<template>
  <div :class="{ 'light-mode': !store.darkMode }">
    <header class="header">
      <div class="header-content">
        <h1>SIGAAFluxo</h1>
        <div class="header-right">
          <select v-model="store.course" @change="store.setCourse(store.course)">
            <option value="">Selecione o Curso</option>
            <option value="SI">Sistemas de Informação</option>
            <option value="CC">Ciência da Computação</option>
            <option value="EC">Engenharia de Computação</option>
          </select>
          <button @click="store.toggleDarkMode()">{{ store.darkMode ? '☀️' : '🌙' }}</button>
          <button @click="store.resetAll()" v-if="store.course">🗑️ Reset</button>
        </div>
      </div>
    </header>

    <div class="progress-bar" v-if="store.course">
      <div class="progress-fill" :style="{ width: store.progress + '%' }"></div>
      <div class="progress-text">{{ store.progress }}% concluído</div>
    </div>

    <main class="container" v-if="store.course">
      <div class="grid">
        <div v-for="(disciplines, period) in store.currentCurriculum" :key="period" class="column">
          <div class="col-header">
            {{ period }}
            <button @click="openPeriodModal(period)" title="Configurar período">⚙️</button>
            <button @click="openAddModal(period)" title="Adicionar disciplina">＋</button>
          </div>
          <div
            v-for="disc in getDisciplines(period)"
            :key="disc"
            :class="['node', getNodeClass(disc)]"
            @click="openModal(disc)"
          >
            {{ disc.length > 20 ? disc.slice(0, 18) + '…' : disc }}
          </div>
        </div>
      </div>
    </main>

    <div class="welcome" v-else>
      <h2>Bem-vindo ao SIGAAFluxo! 👋</h2>
      <p>Selecione seu curso no menu acima</p>
    </div>

    <div class="legend" v-if="store.course">
      <span><div class="box passed"></div> Aprovado</span>
      <span><div class="box inprogress"></div> Cursando</span>
      <span><div class="box failed"></div> Reprovado</span>
      <span><div class="box locked">🔒</div> Bloqueado</span>
      <span><div class="box custom"></div> Optativa</span>
    </div>

    <!-- Modal Disciplina -->
    <div v-if="modalDisc" class="modal" @click.self="modalDisc = null">
      <div class="modal-content">
        <h3>{{ modalDisc }}</h3>
        <button @click="setStatus('passed')">✅ Passei</button>
        <button @click="setStatus('inprogress')">📚 Cursando</button>
        <button @click="setStatus('failed')">❌ Reprovei</button>
        <button @click="setStatus('clear')">⚪ Limpar</button>
        <button @click="modalDisc = null">Fechar</button>
      </div>
    </div>

    <!-- Modal Período -->
    <div v-if="modalPeriod" class="modal" @click.self="modalPeriod = null">
      <div class="modal-content">
        <h3>Configurar {{ modalPeriod }}</h3>
        <button @click="approvePeriod()">✅ Aprovar Todas</button>
        <button @click="clearPeriod()">🗑️ Limpar Todas</button>
        <button @click="modalPeriod = null">Fechar</button>
      </div>
    </div>

    <!-- Modal Adicionar -->
    <div v-if="modalAdd" class="modal" @click.self="modalAdd = null">
      <div class="modal-content">
        <h3>Adicionar Disciplina em {{ modalAdd }}</h3>
        <input v-model="newDiscName" placeholder="Nome da disciplina" @keyup.enter="addDiscipline()">
        <button @click="addDiscipline()">Adicionar</button>
        <button @click="modalAdd = null">Cancelar</button>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useFluxoStore } from './store'

const store = useFluxoStore()
const modalDisc = ref(null)
const modalPeriod = ref(null)
const modalAdd = ref(null)
const newDiscName = ref('')
const toast = ref('')

function getDisciplines(period) {
  const base = store.currentCurriculum[period] || []
  const custom = store.customDisciplines[store.course]?.[period] || []
  return [...base, ...custom]
}

function getNodeClass(disc) {
  if (store.isCustomDiscipline(disc)) return 'custom'
  const st = store.status[disc]
  if (st) return st
  const prereqs = store.currentPrereqs[disc] || []
  const isLocked = prereqs.some(req => store.status[req] !== 'passed')
  return isLocked ? 'locked' : ''
}

function openModal(disc) {
  const cls = getNodeClass(disc)
  if (cls === 'locked') return
  modalDisc.value = disc
}

function setStatus(status) {
  store.setStatus(modalDisc.value, status)
  modalDisc.value = null
  showToast(status === 'clear' ? 'Status limpo' : 'Status atualizado')
}

function openPeriodModal(period) {
  modalPeriod.value = period
}

function approvePeriod() {
  store.approvePeriod(modalPeriod.value)
  modalPeriod.value = null
  showToast('Período aprovado!')
}

function clearPeriod() {
  store.clearPeriod(modalPeriod.value)
  modalPeriod.value = null
  showToast('Período limpo!')
}

function openAddModal(period) {
  modalAdd.value = period
  newDiscName.value = ''
}

function addDiscipline() {
  if (!newDiscName.value.trim()) return
  store.addCustomDiscipline(modalAdd.value, newDiscName.value.trim())
  modalAdd.value = null
  showToast('Disciplina adicionada!')
}

function showToast(msg) {
  toast.value = msg
  setTimeout(() => toast.value = '', 2000)
}
</script>