const base = '/proyectos/EscapAF/'
export default {
  fetch(request, env) {
    const u = new URL(request.url)
    if (u.hostname === 'pedrogomez.dev' || !u.pathname.startsWith(base)) {
      if (u.hostname === 'pedrogomez.dev') u.hostname = 'www.pedrogomez.dev'
      u.pathname = base + u.pathname.replace(/^\/proyectos?\/escapaf\/?|^\//i, '')
      return Response.redirect(u.href, 308)
    }
    u.pathname = u.pathname.slice(base.length - 1)
    return env.ASSETS.fetch(new Request(u, request))
  },
}
