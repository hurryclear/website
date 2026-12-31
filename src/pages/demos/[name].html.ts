// /demos/<name>.html : serves the demos in src/content/posts/demos/ exactly as they are.
// Astro only serves files from public/ by itself. This lets a demo live next to its post instead.
import type { APIRoute, GetStaticPaths } from 'astro';

// import.meta.glob finds the files at build time. `?raw` gives their text; without it, Astro would
// try to turn each .html file into a component.
const demos = import.meta.glob<string>('/src/content/posts/demos/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// One page per file: `params` fills the [name] in the URL, `props` is handed to GET below.
export const getStaticPaths = (() =>
  Object.entries(demos).map(([path, html]) => ({
    params: { name: path.split('/').pop()!.replace(/\.html$/, '') },
    props: { html },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ html: string }> = ({ props }) =>
  new Response(props.html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
