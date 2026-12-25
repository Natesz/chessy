<script setup lang="ts">
// Szobatakarítás-kapu: naponta egyszer megkérdezi, rend van-e a szobában, és egy felnőtt engedélyére vár.
const props = defineProps<{ name: string, storeKey: string }>()

type Step = 'ask' | 'tidy' | 'sending' | 'wait' | 'no' | 'error' | 'open'
const step = ref<Step>('ask')
const KEY = `${props.storeKey}:szoba`
const today = () => new Date().toLocaleDateString('sv-SE')
interface Saved { day: string, ok: boolean, id: string }

const TASKS = ['🧸 A játékok a helyükön vannak', '👕 A ruhák a szekrényben vannak', '🛏️ Az ágy be van vetve', '🗑️ Nincs szemét a földön']
const ticks = ref(TASKS.map(() => false))
const allDone = computed(() => ticks.value.every(Boolean))

let id = ''
let timer: ReturnType<typeof setInterval> | undefined
let failed = 0

function save(ok: boolean) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: today(), ok, id } satisfies Saved))
  }
  catch { /* nem baj */ }
}
function open() {
  clearInterval(timer)
  save(true)
  step.value = 'open'
}

/** A felnőtt válasza a kérés saját, véletlen nevű csatornáján érkezik. */
async function check() {
  try {
    const text = await (await fetch(`https://ntfy.sh/szoba-${id}/json?poll=1&since=all`)).text()
    const answers = text.split('\n').filter(Boolean).map(l => JSON.parse(l) as { event: string, message?: string }).filter(m => m.event === 'message')
    const a = answers[answers.length - 1]?.message
    if (step.value !== 'wait') return
    if (a === 'igen') open()
    else if (a === 'nem') {
      clearInterval(timer)
      id = ''
      save(false)
      ticks.value = TASKS.map(() => false)
      step.value = 'no'
    }
  }
  catch { /* legközelebb újra próbálja */ }
}
function wait() {
  step.value = 'wait'
  clearInterval(timer)
  timer = setInterval(check, 6000)
  check()
}

async function ask() {
  step.value = 'sending'
  id = Array.from(crypto.getRandomValues(new Uint8Array(15)), b => b.toString(16).padStart(2, '0')).join('')
  try {
    const r = await $fetch<{ mode: 'off' | 'sent' }>('/api/szoba-kerdes', { method: 'POST', body: { id }, retry: 0 })
    if (r.mode === 'off') return open()
    save(false)
    wait()
  }
  catch {
    // ha másodszorra sem megy el az üzenet, ne a gyerek igya meg a levét
    if (++failed >= 2) open()
    else step.value = 'error'
  }
}

onMounted(() => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (s?.day !== today()) return
    if (s.ok) step.value = 'open'
    else if (s.id) {
      id = s.id
      wait()
    }
  }
  catch { /* üres */ }
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <slot v-if="step === 'open'" />
  <section v-else class="mt-6 flex w-full max-w-xl flex-col items-center gap-5 rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-6 text-center">
    <p class="text-6xl">
      {{ step === 'wait' || step === 'sending' ? '🦖📨' : '🦖🧹' }}
    </p>

    <template v-if="step === 'ask'">
      <h1 class="text-2xl font-extrabold">
        Szia, {{ name }}! Kitakarítottad a szobádat?
      </h1>
      <p class="text-lg text-slate-300">
        Bob csak rendes szobából indul kalandozni!
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <button class="rounded-xl bg-cyan-400 px-6 py-3 text-lg font-extrabold text-slate-900 hover:bg-cyan-300" @click="ask">
          Igen, kész!
        </button>
        <button class="rounded-xl bg-slate-700 px-6 py-3 text-lg font-bold hover:bg-slate-600" @click="step = 'tidy'">
          Még nem
        </button>
      </div>
    </template>

    <template v-else-if="step === 'tidy' || step === 'no'">
      <h1 class="text-2xl font-extrabold">
        {{ step === 'no' ? 'Majdnem! Nézz körül még egyszer!' : 'Hajrá! Pipáld ki, ami kész:' }}
      </h1>
      <label v-for="(t, i) in TASKS" :key="t" class="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-slate-800 px-4 py-3 text-left text-lg" :class="{ 'opacity-60': ticks[i] }">
        <input v-model="ticks[i]" type="checkbox" class="h-6 w-6 accent-cyan-400">
        {{ t }}
      </label>
      <button :disabled="!allDone" class="rounded-xl bg-cyan-400 px-6 py-3 text-lg font-extrabold text-slate-900 enabled:hover:bg-cyan-300 disabled:opacity-30" @click="ask">
        Kész a szobám!
      </button>
    </template>

    <template v-else-if="step === 'error'">
      <h1 class="text-2xl font-extrabold">
        Nem ment el az üzenet.
      </h1>
      <button class="rounded-xl bg-cyan-400 px-6 py-3 text-lg font-extrabold text-slate-900 hover:bg-cyan-300" @click="ask">
        Próbáld újra
      </button>
    </template>

    <template v-else>
      <h1 class="text-2xl font-extrabold">
        Szuper! Bob elvitte az üzenetet.
      </h1>
      <p class="animate-pulse text-lg text-slate-300">
        Várj egy kicsit: ha egy felnőtt engedélyezi, magától elindul a játék…
      </p>
    </template>
  </section>
</template>
