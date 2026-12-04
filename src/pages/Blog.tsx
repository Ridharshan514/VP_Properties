import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageMeta from '@/components/PageMeta';
import MotionWrapper from '@/components/motion/MotionWrapper';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  author: string;
  published_at: string | null;
  tags: string[] | null;
}

const Blog = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('id,title,slug,excerpt,cover_image_url,author,published_at,tags')
        .eq('status', 'published')
        .order('published_at', { ascending: false });
      setPosts(data || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title="Blog | VP Properties – Sri Lanka Real Estate Insights"
        description="Expert articles on buying, selling, renting, and investing in Sri Lankan real estate from VP Properties."
        canonical="https://vpproperties.lk/blog"
      />
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-20 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">Insights & Stories</span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-foreground font-semibold leading-tight mb-4">
              The <span className="text-gradient-gold">VP Properties</span> Blog
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Market analysis, buyer guides, and expert insights into Sri Lanka's real estate landscape.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          {loading ? (
            <div className="text-center text-muted-foreground py-20">Loading articles...</div>
          ) : posts.length === 0 ? (
            <div className="text-center text-muted-foreground py-20">
              <p className="text-xl mb-2">No articles published yet.</p>
              <p className="text-sm">Check back soon for expert real estate insights.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {posts.map((post, i) => (
                <MotionWrapper key={post.id} delay={i * 0.05}>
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
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {post.tags.slice(0, 2).map(tag => (
                              <span key={tag} className="text-[10px] uppercase tracking-wider font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <h2 className="font-display text-xl font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                          {post.title}
                        </h2>
                        {post.excerpt && (
                          <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">{post.excerpt}</p>
                        )}
                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border/40">
                          <span className="flex items-center gap-1.5"><User className="h-3 w-3" />{post.author}</span>
                          {post.published_at && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3 w-3" />
                              {new Date(post.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          )}
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
                          Read article <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </article>
                  </Link>
                </MotionWrapper>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;
