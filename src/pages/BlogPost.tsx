import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageMeta from '@/components/PageMeta';
import JsonLd from '@/components/JsonLd';
import { Button } from '@/components/ui/button';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  author: string;
  tags: string[] | null;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();
      if (error || !data) {
        setNotFound(true);
      } else {
        setPost(data as Post);
      }
      setLoading(false);
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 text-center text-muted-foreground">Loading article...</div>
        <Footer />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 text-center">
          <h1 className="font-display text-3xl mb-4">Article not found</h1>
          <Link to="/blog"><Button variant="gold">Back to blog</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  const url = `https://vpproperties.lk/blog/${post.slug}`;

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title={post.meta_title || `${post.title} | VP Properties Blog`}
        description={post.meta_description || post.excerpt || `Read ${post.title} on the VP Properties blog.`}
        canonical={url}
        ogImage={post.cover_image_url || undefined}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt || post.meta_description || undefined,
          image: post.cover_image_url || undefined,
          author: { '@type': 'Organization', name: post.author },
          publisher: {
            '@type': 'Organization',
            name: 'VP Properties Pvt Ltd',
            url: 'https://vpproperties.lk',
          },
          datePublished: post.published_at,
          mainEntityOfPage: url,
          keywords: (post.tags || []).join(', ') || undefined,
        }}
      />
      <Navbar />

      {/* Hero */}
      <header className="pt-28 sm:pt-36 pb-10 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-4xl">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to blog
          </Link>
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map(tag => (
                <span key={tag} className="text-[10px] uppercase tracking-wider font-semibold text-accent bg-accent/10 px-2.5 py-1 rounded">
                  {tag}
                </span>
              ))}
            </div>
          )}
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground leading-tight mb-6">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><User className="h-4 w-4" />{post.author}</span>
            {post.published_at && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(post.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            )}
          </div>
        </div>
      </header>

      {post.cover_image_url && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-4xl -mt-2">
          <img src={post.cover_image_url} alt={post.title}
            className="w-full aspect-[16/9] object-cover rounded-2xl" />
        </div>
      )}

      <article className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-3xl">
          <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none
            prose-headings:font-display prose-headings:text-foreground
            prose-a:text-accent prose-a:no-underline hover:prose-a:underline
            prose-img:rounded-xl">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogPost;
