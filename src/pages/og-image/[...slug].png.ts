import { getAllPosts } from "@/data/post";
import { getFormattedDate } from "@/utils/date";
import { renderOgPng } from "@/utils/ogImage";
import { calculateReadingTime } from "@/utils/readingTime";
import type { APIContext, InferGetStaticPropsType } from "astro";

export const prerender = true;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export async function GET(context: APIContext) {
	const { pubDate, title, readingTime, slug } = context.props as Props;
	const date = getFormattedDate(pubDate, { day: "numeric", month: "short", year: "numeric" });
	return renderOgPng({ title, meta: `${date} / ${readingTime}`, section: "posts", seed: slug });
}

export async function getStaticPaths() {
	const posts = await getAllPosts();
	return posts
		.filter(({ data }) => !data.ogImage)
		.map((post) => ({
			params: { slug: post.id },
			props: {
				pubDate: post.data.updatedDate ?? post.data.publishDate,
				title: post.data.title,
				readingTime: calculateReadingTime(post),
				slug: post.id,
			},
		}));
}
