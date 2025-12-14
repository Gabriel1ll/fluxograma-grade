import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useGradeStore = defineStore('grade', () => {
  const occupiedSlots = ref(JSON.parse(localStorage.getItem('occupiedSlots') || '{}'))
  const darkMode = ref(JSON.parse(localStorage.getItem('darkMode') ?? 'true'))

  function persist() {
    localStorage.setItem('occupiedSlots', JSON.stringify(occupiedSlots.value))
    localStorage.setItem('darkMode', JSON.stringify(darkMode.value))
  }

  function parseCode(code) {
    const parts = code.split(/\s+/)
    const slots = []
    
    for (const part of parts) {
      const match = part.match(/^([2-7]+)([MTN])([0-9]+)$/)
      if (!match) return { error: `Código inválido: "${part}"` }
      
      const [, diasCod, periodo, hrsCod] = match
      const offset = { M: 0, T: 6, N: 12 }[periodo]
      
      for (const dia of diasCod) {
        const col = parseInt(dia) - 2
        for (const hora of hrsCod) {
          const horaNum = parseInt(hora)
          const limits = { M: 6, T: 6, N: 4 }
          if (horaNum <= 0 || horaNum > limits[periodo]) {
            return { error: `Horário '${hora}' inválido para período '${periodo}'` }
          }
          const row = offset + horaNum - 1
          const key = `${col}-${row}`
          if (occupiedSlots.value[key]) return { error: 'Conflito de horário!' }
          slots.push(key)
        }
      }
    }
    return { success: true, slots }
  }

  function addDiscipline(nome, prof, code) {
    const result = parseCode(code)
    if (result.error) return { error: result.error }
    
    result.slots.forEach(key => {
      occupiedSlots.value[key] = {
        disciplina: nome,
        professor: prof,
        codigoHorario: code
      }
    })
    persist()
    return { success: true }
  }

  function addActivity(nome, code, type) {
    const result = parseCode(code)
    if (result.error) return { error: result.error }
    
    result.slots.forEach(key => {
      occupiedSlots.value[key] = {
        disciplina: nome,
        professor: 'Atividade',
        codigoHorario: code,
        isActivity: true,
        type
      }
    })
    persist()
    return { success: true }
  }

  function removeByName(nome, prof) {
    Object.keys(occupiedSlots.value).forEach(key => {
      const slot = occupiedSlots.value[key]
      if (slot.disciplina === nome && slot.professor === prof) {
        delete occupiedSlots.value[key]
      }
    })
    persist()
  }

  function clearAll() {
    occupiedSlots.value = {}
    persist()
  }

  function toggleDarkMode() {
    darkMode.value = !darkMode.value
    persist()
  }

  return {
    occupiedSlots,
    darkMode,
    addDiscipline,
    addActivity,
    removeByName,
    clearAll,
    toggleDarkMode
  }
})