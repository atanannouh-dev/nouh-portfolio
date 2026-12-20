const posts = [
  {
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=960&q=80",
    alt: "blogImageOneAlt",
    category: "blogCategoryFrontend",
    title: "blogPostOneTitle",
    description: "blogPostOneDescription",
  },
  {
    image: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=960&q=80",
    alt: "blogImageTwoAlt",
    category: "blogCategoryDesign",
    title: "blogPostTwoTitle",
    description: "blogPostTwoDescription",
  },
  {
    image: "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=960&q=80",
    alt: "blogImageThreeAlt",
    category: "blogCategoryLearning",
    title: "blogPostThreeTitle",
    description: "blogPostThreeDescription",
  },
];

function Blog({ t }) {
  return (
    <section id="blog" className="section blog-section">
      <p className="blog-kicker">{t.blogEyebrow}</p>
      <h2 className="title">{t.blog}</h2>
      <div className="cards blog-grid">
        {posts.map((post) => (
          <article className="card blog-card" key={post.title}>
            <img src={post.image} alt={t[post.alt]} loading="lazy" />
            <div className="blog-card-content">
              <p className="blog-category">{t[post.category]}</p>
              <h3>{t[post.title]}</h3>
              <p className="blog-description">{t[post.description]}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Blog;
