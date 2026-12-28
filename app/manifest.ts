export default function manifest() {
  return { name:"Al Ashbal Students’ Union", short_name:"Al Ashbal", start_url:"/", display:"standalone" as const, background_color:"#ffffff", theme_color:"#10114A",
    icons:[{ src:"/icon-192.png", sizes:"192x192", type:"image/png" },{ src:"/icon-512.png", sizes:"512x512", type:"image/png" }] };
}
