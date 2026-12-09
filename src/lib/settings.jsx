import { createContext, useContext, useEffect, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

/** Configurações da loja, salvas em config/loja: { nome, whatsapp }. */
const ref = doc(db, 'config', 'loja')
const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({ nome: '', whatsapp: '', loading: true })

  useEffect(() => {
    getDoc(ref)
      .then((snap) => setSettings({ nome: '', whatsapp: '', ...snap.data(), loading: false }))
      .catch(() => setSettings((s) => ({ ...s, loading: false })))
  }, [])

  useEffect(() => { document.title = settings.nome || 'Catálogo' }, [settings.nome])

  const save = async (data) => {
    await setDoc(ref, data)
    setSettings({ ...data, loading: false })
  }

  return (
    <SettingsContext.Provider value={{ ...settings, storeName: settings.nome || 'Catálogo', save }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
