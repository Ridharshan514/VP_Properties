import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { Button } from '@/components/ui/button';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  published_at: string | null;
}

const BlogTeaser = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('id,title,slug,excerpt,cover_image_url,published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(3);
      setPosts(data || []);
      setLoading(false);
    })();
  }, []);

  if (loading || posts.length === 0) return null;

  return (
    <section className="py-20 sm:py-28 lg:py-36 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <MotionWrapper className="text-center mb-12 lg:mb-16 max-w-2xl mx-auto">
          <span className="text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
            From Our Blog
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-4">
            Insights & <span className="text-gradient-gold">Market Knowledge</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground">
            Expert perspectives on Sri Lanka's real estate market.
          </p>
        </MotionWrapper>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mb-10">
          {posts.map((post, i) => (
            <MotionWrapper key={post.id} delay={i * 0.08}>
              <Link to={`/blog/${post.slug}`} className="group block h-full">
                <article className="bg-card rounded-2xl border border-border/40 overflow-hidden h-full flex flex-col hover:border-accent/30 transition-all duration-300"
                  style={{ boxShadow: 'var(--shadow-soft)' }}>
                  <div className="aspect-[16/10] overflow-hidden bg-muted">
                    {post.cover_image_url ? (
                      <img src={post.cover_image_url} alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-accent/10 to-accent/5" />
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-1">{post.excerpt}</p>
                    )}
                    {post.published_at && (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                </article>
              </Link>
            </MotionWrapper>
          ))}
        </div>

        <div className="text-center">
          <Button variant="outline" size="lg" className="rounded-full group border-2" asChild>
            <Link to="/blog">
              View all articles
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BlogTeaser;
