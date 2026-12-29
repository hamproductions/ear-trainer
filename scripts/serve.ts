import page from "../index.html"

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4190),
  hostname: "127.0.0.1",
  routes: {
    "/": page,
    "/drills/*": (request) => new Response(Bun.file(`drills/dist${decodeURIComponent(new URL(request.url).pathname.slice("/drills".length)).replace(/\/$/, "/index.html")}`)),
    "/sounds/*": (request) => new Response(Bun.file(`public${decodeURIComponent(new URL(request.url).pathname)}`)),
  },
  development: { hmr: false },
})
console.log(server.url.href)
