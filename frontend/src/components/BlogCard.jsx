/*
Purpose:
Reusable component for displaying a blog.

Need:
Instead of repeating card code in every page,
we create one reusable component.
*/

import { Link } from "react-router-dom";

function BlogCard({ blog }) {

  return (

    <div className="card shadow-sm mb-4">

      <div className="card-body">

        <h3>{blog.title}</h3>

        <p>{blog.description}</p>

        <p>
          <strong>Author:</strong> {blog.author}
        </p>

        <Link
          to={`/blog/${blog.id}`}
          className="btn btn-primary"
        >
          Read More
        </Link>

      </div>

    </div>

  );
}

export default BlogCard;