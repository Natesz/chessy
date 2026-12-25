// Szobatakarítás-kapu: értesítést küld a felnőtt telefonjára (ntfy.sh), Igen / Még nem gombbal.
// A csatorna neve titok: NUXT_NTFY_TOPIC környezeti változó. Ha nincs beállítva, a kapu nem kér engedélyt.
let last = 0

export default defineEventHandler(async (event) => {
  const { ntfyTopic, ntfyToken } = useRuntimeConfig(event)
  if (!ntfyTopic) return { mode: 'off' as const }
  const body = await readBody<{ id?: unknown }>(event)
  const id = typeof body?.id === 'string' ? body.id : ''
  if (!/^[a-z0-9]{20,40}$/.test(id)) throw createError({ statusCode: 400, statusMessage: 'Hibás azonosító' })
  // ne lehessen teleszemetelni a telefont
  if (Date.now() - last < 10_000) throw createError({ statusCode: 429, statusMessage: 'Várj egy kicsit' })
  last = Date.now()

  const reply = `https://ntfy.sh/szoba-${id}`
  try {
    await $fetch('https://ntfy.sh/', {
      method: 'POST',
      timeout: 8000,
      headers: ntfyToken ? { Authorization: `Bearer ${ntfyToken}` } : {},
      body: {
        topic: ntfyTopic,
        title: 'Kész a szobatakarítás! 🧹',
        message: 'Mehet a mai játék?',
        priority: 4,
        actions: [
          { action: 'http', label: 'Igen, játszhat', url: reply, method: 'POST', body: 'igen', clear: true },
          { action: 'http', label: 'Még nem', url: reply, method: 'POST', body: 'nem', clear: true },
        ],
      },
    })
  }
  catch {
    last = 0
    throw createError({ statusCode: 502, statusMessage: 'Az üzenet nem ment el' })
  }
  return { mode: 'sent' as const }
})
