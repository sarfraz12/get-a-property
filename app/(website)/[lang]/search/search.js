"use client";

import Container from "@/components/generalUse/container";
import PostCard from "@/components/posts/PostCard";
import SearchInput from "@/components/ui/search";
import { searchquery } from "@/lib/sanity/groq";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/sanity/client";

export default function Search(props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || null;

  console.log("Query",query)

  const [timer, setTimer] = useState(null);
  const { data } = useSWR(
    [searchquery, { query: query, lang: props.lang }],
    fetcher
  );

  const handleChange = e => {
    clearTimeout(timer);
    const newTimer = setTimeout(() => {
      router.push(`/${props.lang}/search?q=${e.target.value}`);
    }, 500);
    setTimer(newTimer);
  };

  return (
    <>
      <div>
        <div className="flex items-center justify-center mt-14 ">
          <h1 className="text-xl font-semibold tracking-tight lg:leading-tight text-brand-primary lg:text-3xl dark:text-white">
            {query ? `Search results for "${query}"` : "Search"}
          </h1>
        </div>

        <div className="max-w-md mx-auto mt-5">
          <SearchInput
            q={query}
            handleChange={handleChange}
            placeholder="Enter keywords"
          />
        </div>
      </div>

      <Container>
        {!query && (
          <div className="flex items-center justify-center h-40">
            <span className="text-lg text-gray-500 dark:text-gray-400">NO QUERY</span>
          </div>
        )}
        {query && data?.length === 0 && (
          <div className="flex items-center justify-center h-40">
            <span className="text-lg text-gray-500 dark:text-gray-400">
              No posts found for {query}. Try again!
            </span>
          </div>
        )}
        {query && !data && (
          <div className="flex items-center justify-center h-40">
            <svg
              className="w-6 h-6 text-gray-500 dark:text-gray-400 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>{" "}
          </div>
        )}
        {/* Antes usaba <PostList>; ahora <PostCard> -- pedido del
            usuario: "todos los post list" con la misma armonía y
            estilo (precio/ubicación/puntos clave/categoría con color
            real), sea cual sea la página donde se listen posts. */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3 lg:gap-x-8">
          {data &&
            data.map((post, index) => (
              <PostCard key={post._id || index} post={post} index={index} lang={props.lang} pathPrefix="all" />
            ))}
        </div>
      </Container>
    </>
  );
}
