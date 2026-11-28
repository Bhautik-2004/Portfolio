import { MetadataRoute } from "next";
import { getAllCategorizedPosts } from "./lib/posts";
import { metaData } from "./lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const today = new Date().toISOString().split("T")[0];

  const routes = ["", "/projects", "/content/all", "/photos"].map((route) => ({
    url: `${metaData.baseUrl}${route}`,
    lastModified: today,
    priority: route === "" ? 1 : 0.8,
  }));

  const categories = ["blog", "papers", "notes"].map((c) => ({
    url: `${metaData.baseUrl}/content/${c}`,
    lastModified: today,
    priority: 0.6,
  }));

  const posts = getAllCategorizedPosts().map((post) => ({
    url: `${metaData.baseUrl}/content/${post.category}/${post.slug}`,
    lastModified: post.metadata.publishedAt,
    priority: 0.7,
  }));

  return [...routes, ...categories, ...posts];
}
