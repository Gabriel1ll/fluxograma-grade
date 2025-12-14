import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { curriculum, prerequisites } from './data'

export const useFluxoStore = defineStore('fluxo', () => {
  const status = ref(JSON.parse(localStorage.getItem('simfluxo_status') || '{}'))
  const customDisciplines = ref(JSON.parse(localStorage.getItem('simfluxo_custom_disciplines') || '{}'))
  const course = ref(localStorage.getItem('simfluxo_course') || '')
  const darkMode = ref(JSON.parse(localStorage.getItem('simfluxo_dark_mode') ?? 'true'))

  const currentCurriculum = computed(() => course.value ? curriculum[course.value] : {})
  const currentPrereqs = computed(() => course.value ? prerequisites[course.value] : {})
  
  const allDisciplines = computed(() => {
    const all = Object.values(currentCurriculum.value).flat()
    return all.filter(d => !isCustomDiscipline(d))
  })

  const progress = computed(() => {
    const total = allDisciplines.value.length
    if (total === 0) return 0
    const passed = allDisciplines.value.filter(d => status.value[d] === 'passed').length
    return Math.round((passed / total) * 100)
  })

  function persist() {
    localStorage.setItem('simfluxo_status', JSON.stringify(status.value))
    localStorage.setItem('simfluxo_custom_disciplines', JSON.stringify(customDisciplines.value))
    localStorage.setItem('simfluxo_course', course.value)
    localStorage.setItem('simfluxo_dark_mode', JSON.stringify(darkMode.value))
  }

  function setCourse(newCourse) {
    course.value = newCourse
    persist()
  }

  function setStatus(discipline, newStatus) {
    if (newStatus === 'clear') {
      delete status.value[discipline]
    } else {
      status.value[discipline] = newStatus
    }
    persist()
  }

  function isCustomDiscipline(name) {
    if (!course.value || !customDisciplines.value[course.value]) return false
    return Object.values(customDisciplines.value[course.value]).flat().includes(name)
  }

  function addCustomDiscipline(period, name) {
    if (!customDisciplines.value[course.value]) {
      customDisciplines.value[course.value] = {}
    }
    if (!customDisciplines.value[course.value][period]) {
      customDisciplines.value[course.value][period] = []
    }
    customDisciplines.value[course.value][period].push(name)
    persist()
  }

  function approvePeriod(period) {
    const disciplines = currentCurriculum.value[period] || []
    disciplines.forEach(d => {
      if (!isCustomDiscipline(d)) {
        status.value[d] = 'passed'
      }
    })
    persist()
  }

  function clearPeriod(period) {
    const disciplines = currentCurriculum.value[period] || []
    disciplines.forEach(d => {
      if (!isCustomDiscipline(d)) {
        delete status.value[d]
      }
    })
    persist()
  }

  function resetAll() {
    status.value = {}
    customDisciplines.value = {}
    persist()
  }

  function toggleDarkMode() {
    darkMode.value = !darkMode.value
    persist()
  }

  return {
    status,
    customDisciplines,
    course,
    darkMode,
    currentCurriculum,
    currentPrereqs,
    allDisciplines,
    progress,
    setCourse,
    setStatus,
    isCustomDiscipline,
    addCustomDiscipline,
    approvePeriod,
    clearPeriod,
    resetAll,
    toggleDarkMode,
    persist
  }
})