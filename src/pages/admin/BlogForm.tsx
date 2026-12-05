import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { logAuditAction } from '@/lib/audit';
import { getErrorMessage } from '@/lib/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const slugify = (s: string) =>
  s.toLowerCase().trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  author: string;
  tags: string;
  status: 'draft' | 'published';
  meta_title: string;
  meta_description: string;
}

const initial: FormState = {
  title: '', slug: '', excerpt: '', content: '', cover_image_url: '',
  author: 'VP Properties', tags: '', status: 'draft',
  meta_title: '', meta_description: '',
};

export default function BlogForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState<FormState>(initial);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      const { data, error } = await supabase.from('blog_posts').select('*').eq('id', id!).maybeSingle();
      if (error || !data) {
        toast({ title: 'Error', description: 'Post not found', variant: 'destructive' });
        navigate('/admin/blog');
        return;
      }
      setForm({
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || '',
        content: data.content || '',
        cover_image_url: data.cover_image_url || '',
        author: data.author,
        tags: (data.tags || []).join(', '),
        status: (data.status === 'published' ? 'published' : 'draft'),
        meta_title: data.meta_title || '',
        meta_description: data.meta_description || '',
      });
      setLoading(false);
    })();
  }, [id, isEdit, navigate]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !isEdit && !prev.slug) next.slug = slugify(value as string);
      return next;
    });
  };

  const uploadImage = async (file: File, target: 'cover' | 'inline') => {
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('blog-images').upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
      const url = data.publicUrl;
      if (target === 'cover') {
        update('cover_image_url', url);
      } else {
        update('content', form.content + `\n\n![image](${url})\n\n`);
      }
      toast({ title: 'Uploaded', description: 'Image added' });
    } catch (e: unknown) {
      toast({ title: 'Upload failed', description: getErrorMessage(e), variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim()) {
      toast({ title: 'Missing fields', description: 'Title and slug are required', variant: 'destructive' });
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug: slugify(form.slug),
      excerpt: form.excerpt.trim() || null,
      content: form.content,
      cover_image_url: form.cover_image_url || null,
      author: form.author.trim() || 'VP Properties',
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      status: form.status,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      published_at: form.status === 'published' ? new Date().toISOString() : null,
    };

    try {
      if (isEdit) {
        // Don't overwrite published_at if already published
        const { data: existing } = await supabase.from('blog_posts').select('published_at,status').eq('id', id!).maybeSingle();
        if (existing?.status === 'published' && existing.published_at && form.status === 'published') {
          payload.published_at = existing.published_at;
        }
        const { error } = await supabase.from('blog_posts').update(payload).eq('id', id!);
        if (error) throw error;
        logAuditAction('blog_updated', 'blog_post', id);
        toast({ title: 'Saved', description: 'Post updated' });
      } else {
        const { data, error } = await supabase.from('blog_posts').insert(payload).select('id').single();
        if (error) throw error;
        logAuditAction('blog_created', 'blog_post', data.id);
        toast({ title: 'Created', description: 'Post created' });
      }
      navigate('/admin/blog');
    } catch (e: unknown) {
      toast({ title: 'Error', description: getErrorMessage(e), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/blog"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
          <div>
            <h1 className="font-display text-2xl font-bold">{isEdit ? 'Edit Post' : 'New Post'}</h1>
            <p className="text-sm text-muted-foreground">Markdown supported</p>
          </div>
        </div>
        <Button type="button" variant="outline" onClick={() => setShowPreview(p => !p)}>
          {showPreview ? 'Hide preview' : 'Show preview'}
        </Button>
      </div>

      <form onSubmit={onSubmit} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <Label>Title *</Label>
            <Input value={form.title} onChange={e => update('title', e.target.value)} required />
          </div>
          <div>
            <Label>Slug *</Label>
            <Input value={form.slug} onChange={e => update('slug', slugify(e.target.value))} required />
            <p className="text-xs text-muted-foreground mt-1">URL: /blog/{form.slug || 'your-slug'}</p>
          </div>
          <div>
            <Label>Excerpt</Label>
            <Textarea rows={2} value={form.excerpt} onChange={e => update('excerpt', e.target.value)}
              placeholder="Short summary for the blog list and SEO" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <Label>Content (Markdown)</Label>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0], 'inline')}
                />
                <Button type="button" variant="outline" size="sm" asChild disabled={uploading}>
                  <span>
                    {uploading ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <ImageIcon className="mr-2 h-3 w-3" />}
                    Insert image
                  </span>
                </Button>
              </label>
            </div>
            <Textarea
              rows={18}
              value={form.content}
              onChange={e => update('content', e.target.value)}
              className="font-mono text-sm"
              placeholder={'# Heading\n\nWrite your post here. Use **bold**, *italics*, lists, links, and ![images](url).'}
            />
          </div>

          {showPreview && (
            <div className="rounded-lg border bg-card p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4">Preview</h3>
              <article className="prose prose-neutral dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{form.content || '_Nothing to preview_'}</ReactMarkdown>
              </article>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border bg-card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="status-switch" className="flex flex-col">
                <span>Published</span>
                <span className="text-xs font-normal text-muted-foreground">Visible to site visitors</span>
              </Label>
              <Switch
                id="status-switch"
                checked={form.status === 'published'}
                onCheckedChange={v => update('status', v ? 'published' : 'draft')}
              />
            </div>
            <Button type="submit" variant="gold" className="w-full" disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isEdit ? 'Update post' : 'Create post'}
            </Button>
          </div>

          <div className="rounded-lg border bg-card p-4 space-y-3">
            <Label>Cover image</Label>
            {form.cover_image_url ? (
              <div className="relative">
                <img src={form.cover_image_url} alt="" className="w-full rounded aspect-video object-cover" />
                <Button type="button" variant="destructive" size="icon"
                  className="absolute top-2 right-2 h-7 w-7"
                  onClick={() => update('cover_image_url', '')}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center cursor-pointer rounded-lg border-2 border-dashed p-6 text-center hover:bg-muted/50">
                <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">{uploading ? 'Uploading...' : 'Click to upload'}</span>
                <input type="file" accept="image/*" className="hidden"
                  onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0], 'cover')} />
              </label>
            )}
          </div>

          <div className="rounded-lg border bg-card p-4 space-y-3">
            <div>
              <Label>Author</Label>
              <Input value={form.author} onChange={e => update('author', e.target.value)} />
            </div>
            <div>
              <Label>Tags</Label>
              <Input value={form.tags} onChange={e => update('tags', e.target.value)}
                placeholder="real estate, investment" />
              <p className="text-xs text-muted-foreground mt-1">Comma separated</p>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4 space-y-3">
            <p className="text-sm font-semibold">SEO</p>
            <div>
              <Label>Meta title</Label>
              <Input value={form.meta_title} onChange={e => update('meta_title', e.target.value)} maxLength={60} />
              <p className="text-xs text-muted-foreground mt-1">{form.meta_title.length}/60</p>
            </div>
            <div>
              <Label>Meta description</Label>
              <Textarea rows={3} value={form.meta_description}
                onChange={e => update('meta_description', e.target.value)} maxLength={160} />
              <p className="text-xs text-muted-foreground mt-1">{form.meta_description.length}/160</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
