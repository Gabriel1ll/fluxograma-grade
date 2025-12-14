<template>
  <div :class="{ 'light-mode': !store.darkMode }">
    <header class="header">
      <h1>Simulador de Grade</h1>
      <div class="header-actions">
        <button @click="store.toggleDarkMode()">{{ store.darkMode ? '☀️' : '🌙' }}</button>
        <button @click="showClearConfirm = true">🗑️ Limpar</button>
      </div>
    </header>

    <div class="container">
      <aside class="sidebar">
        <h2>Adicionar</h2>
        
        <div class="form-section">
          <h3>Disciplina</h3>
          <input v-model="formDisc.nome" placeholder="Nome da Disciplina">
          <input v-model="formDisc.prof" placeholder="Nome do Professor">
          <input v-model="formDisc.codigo" placeholder="Código (ex: 24T12)">
          <button @click="adicionarDisciplina()">➕ Adicionar Disciplina</button>
        </div>

        <div class="form-section">
          <h3>Atividade</h3>
          <select v-model="formAtiv.tipo">
            <option value="pibic">PIBIC</option>
            <option value="pibiti">PIBITI</option>
            <option value="estagio">Estágio</option>
            <option value="monitoria">Monitoria</option>
            <option value="outro">Outro</option>
          </select>
          <input v-if="formAtiv.tipo === 'outro'" v-model="formAtiv.nome" placeholder="Nome da Atividade">
          <input v-model="formAtiv.codigo" placeholder="Código (ex: 24T12)">
          <button @click="adicionarAtividade()">➕ Adicionar Atividade</button>
        </div>
      </aside>

      <main class="timetable-wrapper">
        <div class="timetable">
          <div class="cell header">Horários</div>
          <div v-for="dia in dias" :key="dia" class="cell header">{{ dia }}</div>
          
          <template v-for="(hora, i) in horarios" :key="i">
            <div class="cell time">{{ hora }}</div>
            <div
              v-for="col in 6"
              :key="`${col}-${i}`"
              :class="['cell', getCellClass(col - 1, i)]"
              @click="openEditModal(col - 1, i)"
            >
              {{ getCellText(col - 1, i) }}
            </div>
          </template>
        </div>
      </main>
    </div>

    <!-- Modal Edit -->
    <div v-if="editSlot" class="modal" @click.self="editSlot = null">
      <div class="modal-content">
        <h3>{{ editSlot.disciplina }}</h3>
        <p v-if="!editSlot.isActivity"><strong>Prof:</strong> {{ editSlot.professor }}</p>
        <p><strong>Código:</strong> {{ editSlot.codigoHorario }}</p>
        <button @click="removerItem()">🗑️ Excluir</button>
        <button @click="editSlot = null">Fechar</button>
      </div>
    </div>

    <!-- Modal Clear Confirm -->
    <div v-if="showClearConfirm" class="modal" @click.self="showClearConfirm = false">
      <div class="modal-content">
        <h3>Limpar tudo?</h3>
        <p>Isso removerá todas as disciplinas e atividades.</p>
        <button @click="limparTudo()">Sim, limpar</button>
        <button @click="showClearConfirm = false">Cancelar</button>
      </div>
    </div>

    <div v-if="toast" class="toast" :class="toast.type">{{ toast.msg }}</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGradeStore } from './store'
import { dias, horarios } from './data'

const store = useGradeStore()

const formDisc = ref({ nome: '', prof: '', codigo: '' })
const formAtiv = ref({ tipo: 'pibic', nome: '', codigo: '' })
const editSlot = ref(null)
const showClearConfirm = ref(false)
const toast = ref(null)

function getCellClass(col, row) {
  const key = `${col}-${row}`
  const slot = store.occupiedSlots[key]
  if (!slot) return ''
  if (slot.isActivity) return slot.type || 'atividade'
  return 'disciplina'
}

function getCellText(col, row) {
  const key = `${col}-${row}`
  const slot = store.occupiedSlots[key]
  if (!slot) return ''
  const text = slot.disciplina + (slot.professor !== 'Atividade' ? '\n' + slot.professor : '')
  return text.length > 30 ? text.slice(0, 28) + '…' : text
}

function adicionarDisciplina() {
  const { nome, prof, codigo } = formDisc.value
  if (!nome || !prof || !codigo) {
    showToast('Preencha todos os campos', 'error')
    return
  }
  
  const result = store.addDiscipline(nome, prof, codigo.toUpperCase())
  if (result.error) {
    showToast(result.error, 'error')
  } else {
    formDisc.value = { nome: '', prof: '', codigo: '' }
    showToast('Disciplina adicionada!', 'success')
  }
}

function adicionarAtividade() {
  const { tipo, nome, codigo } = formAtiv.value
  if (!codigo) {
    showToast('Preencha o código', 'error')
    return
  }
  
  let nomeFinal = tipo === 'outro' ? nome : tipo.toUpperCase()
  if (tipo === 'outro' && !nome) {
    showToast('Preencha o nome da atividade', 'error')
    return
  }
  
  const result = store.addActivity(nomeFinal, codigo.toUpperCase(), tipo)
  if (result.error) {
    showToast(result.error, 'error')
  } else {
    formAtiv.value = { tipo: 'pibic', nome: '', codigo: '' }
    showToast('Atividade adicionada!', 'success')
  }
}

function openEditModal(col, row) {
  const key = `${col}-${row}`
  const slot = store.occupiedSlots[key]
  if (slot) editSlot.value = slot
}

function removerItem() {
  store.removeByName(editSlot.value.disciplina, editSlot.value.professor)
  editSlot.value = null
  showToast('Item removido', 'info')
}

function limparTudo() {
  store.clearAll()
  showClearConfirm.value = false
  showToast('Grade limpa!', 'info')
}

function showToast(msg, type = 'info') {
  toast.value = { msg, type }
  setTimeout(() => toast.value = null, 2000)
}
</script>