import { createRouter } from "@/lib/create-router"
import { publicUrl } from "@/lib/public-url"
import { serveAsset } from "#platform"

const router = createRouter()

router.get("/", (c) => c.redirect("/admin/"))
router.get("/health", (c) => c.json({ status: "ok" }))
router.get("/favicon.png", serveAsset("/admin/favicon.png"))
router.get("/admin/*", serveAsset(), serveAsset("/admin/"))

router.get("/pair", (c) => {
  const { token, name = "", type = "mobile" } = c.req.query()
  const url = encodeURIComponent(publicUrl(c))
  const label = encodeURIComponent(name)
  return c.redirect(
    `refine://pair?token=${token}&url=${url}&name=${label}&type=${type}`,
  )
})

export default router
