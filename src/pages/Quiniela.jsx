import { useState, useEffect } from "react"
import logo from "../assets/logo.png"
import fondo from "../assets/fondo.jpg"


const partidosIniciales = [
  { id: 1, local: "América", visitante: "Chivas" },
  { id: 2, local: "Cruz Azul", visitante: "Pumas" },
  { id: 3, local: "Tigres", visitante: "Monterrey" },
  { id: 4, local: "Toluca", visitante: "Pachuca" },
  { id: 5, local: "León", visitante: "Santos" },
  { id: 6, local: "Atlas", visitante: "Necaxa" },
  { id: 7, local: "Juárez", visitante: "Tijuana" },
  { id: 8, local: "Mazatlán", visitante: "Puebla" },
  { id: 9, local: "Querétaro", visitante: "San Luis" },
  { id: 10, local: "Atlas", visitante: "América" }
]

export default function Quiniela() {
  const [nombre, setNombre] = useState("")
  const [costoBase, setCostoBase] = useState(50)
  const [estadoQuiniela, setEstadoQuiniela] = useState("abierta")
  const [selecciones, setSelecciones] = useState({})
  const [folio, setFolio] = useState(null)
  const [confirmado, setConfirmado] = useState(false)
  const [error, setError] = useState("")
  const [isAdmin, setIsAdmin] = useState(false)
  const [partidos, setPartidos] = useState([])
  const [fechaCierre, setFechaCierre] = useState("")
  const calcularQuinielas = () => {
  let total = 1

  for (let p of partidos) {
    const sel = selecciones[p.id]
    if (sel && sel.length > 0) {
      total *= sel.length
    }
  }

  return total
}


  /* =========================
     CARGA INICIAL
  ========================= */
  useEffect(() => {
  fetch("https://script.google.com/macros/s/AKfycbxe8hxsBPlLP1Sn-5tgnOwT_AZgdLj34V0WGsl_g6TN2l57VtLXc-c_H4muMS3lGHfJGQ/exec")
    .then(res => res.json())
    .then(data => {
      /* ===== PARTIDOS ===== */
      setPartidos(data.partidos)

      /* ===== CONFIG ===== */
      setCostoBase(Number(data.config.costo_base))
      setFechaCierre(data.config.fecha_cierre)
      setEstadoQuiniela(data.config.estado)
    })
    .catch(err => {
      console.error("Error cargando configuración", err)
      alert("No se pudo cargar la quiniela")
    })

  if (sessionStorage.getItem("isAdmin") === "true") {
    setIsAdmin(true)
  }
}, [])

  /* =========================
     FUNCIONES
  ========================= */
  const toggleSeleccion = (id, op) => {
    if (confirmado) return

    setSelecciones(prev => {
      const actual = prev[id] || []
      const nueva = actual.includes(op)
        ? actual.filter(x => x !== op)
        : [...actual, op]

      return { ...prev, [id]: nueva }
    })
  }

  const validarQuiniela = () => {
    if (!nombre.trim()) return "Debes ingresar tu nombre"
    for (let p of partidos) {
      if (!selecciones[p.id] || selecciones[p.id].length === 0) {
        return "Debes seleccionar resultado en los 10 partidos"
      }
    }
    return null
  }

  const generarFolio = () => {
    return "QN-" + Math.random().toString(36).substring(2, 8).toUpperCase()
  }

   const totalQuinielas = calcularQuinielas()
   const costoTotal = totalQuinielas * costoBase

  const confirmarQuiniela = () => {
  const msg = validarQuiniela()
  if (msg) {
    setError(msg)
    return
  }

  const nuevoFolio = generarFolio()

  /* =========================
     1️⃣ OBJETO PARA LOCAL
  ========================= */
  const data = {
    folio: nuevoFolio,
    nombre,
    selecciones,
    quinielas: totalQuinielas,
    costo: costoTotal,
    fecha: new Date().toISOString().split("T")[0]
  }

  const guardadas = JSON.parse(localStorage.getItem("quinielas")) || []
  guardadas.push(data)
  localStorage.setItem("quinielas", JSON.stringify(guardadas))

  /* =========================
     2️⃣ OBJETO PARA GOOGLE SHEETS
     (MISMO CONTENIDO, OTRAS LLAVES)
  ========================= */
  const payloadSheets = {
    Folio: nuevoFolio,
    Nombre: nombre,
    Fecha: new Date().toLocaleString("es-MX"),
    Quinielas: totalQuinielas,
    Costo: costoTotal,

    P1: selecciones[1]?.join("") || "",
    P2: selecciones[2]?.join("") || "",
    P3: selecciones[3]?.join("") || "",
    P4: selecciones[4]?.join("") || "",
    P5: selecciones[5]?.join("") || "",
    P6: selecciones[6]?.join("") || "",
    P7: selecciones[7]?.join("") || "",
    P8: selecciones[8]?.join("") || "",
    P9: selecciones[9]?.join("") || "",
    P10: selecciones[10]?.join("") || ""
  }

  /* =========================
     3️⃣ ENVÍO A APPS SCRIPT
  ========================= */
  fetch("https://script.google.com/macros/s/AKfycbxe8hxsBPlLP1Sn-5tgnOwT_AZgdLj34V0WGsl_g6TN2l57VtLXc-c_H4muMS3lGHfJGQ/exec", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(payloadSheets)
  })
    .then(res => res.json())
    .then(() => {
      console.log("✅ Guardado en Google Sheets")
    })
    .catch(err => {
      console.error("❌ Error al guardar en Sheets", err)
    })

  /* =========================
     4️⃣ CIERRE NORMAL
  ========================= */
  setFolio(nuevoFolio)
  setConfirmado(true)
  setError("")
}


  const nuevaQuiniela = () => {
    setNombre("")
    setSelecciones({})
    setFolio(null)
    setConfirmado(false)
    setError("")
  }

  const actualizarPartido = (id, campo, valor) => {
    const nuevos = partidos.map(p =>
      p.id === id ? { ...p, [campo]: valor } : p
    )
    setPartidos(nuevos)
  }

  const loginAdmin = () => {
    const pass = prompt("Contraseña admin")
    if (pass === "AdminWesker77999977$") {
      sessionStorage.setItem("isAdmin", "true")
      setIsAdmin(true)
    } else {
      alert("Incorrecta")
    }
  }

  const logoutAdmin = () => {
    sessionStorage.removeItem("isAdmin")
    setIsAdmin(false)
  }

  const borrarQuinielas = () => {
  const confirmar = confirm(
    "⚠️ Esto eliminará TODAS las quinielas registradas. ¿Deseas continuar?"
  )
  if (!confirmar) return

  localStorage.removeItem("quinielas")
  alert("✅ Quinielas eliminadas correctamente")
}

  const exportarQuinielas = () => {
    const data = JSON.parse(localStorage.getItem("quinielas")) || []
    if (!data.length) return alert("No hay quinielas")

    const encabezados = [
  "Folio",
  "Nombre",
  "Fecha",
  "Quinielas",
  "Costo",
  ...partidos.map(p => `${p.local} vs ${p.visitante}`)
]


    const filas = data.map(q => [
  q.folio,
  q.nombre,
  q.fecha,
  q.quinielas,
  q.costo,
  ...partidos.map(p => q.selecciones[p.id]?.join("") || "")
])

    const csv = [encabezados, ...filas].map(r => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "quinielas.csv"
    link.click()
  } 

    const quinielaCerrada = () => {
  if (estadoQuiniela === "cerrada") return true
  if (!fechaCierre) return false
  return new Date() >= new Date(fechaCierre)
}

  
    const formatearFecha = (fecha) => {
  if (!fecha) return ""
  return new Date(fecha).toLocaleString("es-MX", {
    dateStyle: "full",
    timeStyle: "short"
  })
}

  /* =========================
     RENDER
  ========================= */
  return (
    <div
      className="min-h-screen w-full flex justify-center"
      style={{
       backgroundImage: `url(${fondo})`,
       backgroundSize: "cover",
       backgroundPosition: "center",
       backgroundRepeat: "no-repeat"
      }}
    >
      <header className="flex justify-center sm:absolute sm:top-4 sm:left-4 w-auto mb-4 sm:mb-0">
  <img
    src={logo}
    className="w-14 sm:w-20 h-auto object-contain"
  />
</header>


      <div className="absolute top-1 right-1 sm:top-4 sm:right-4">
        {!isAdmin ? (
          <button onClick={loginAdmin} className="bg-yellow-400 px-0.1 py-0.1">
            Admin
          </button>
        ) : (
          <button onClick={logoutAdmin} className="bg-red-500 px-4 py-2">
            Salir
          </button>
        )}
      </div>

      <div className="bg-gray-800 text-white p-4 sm:p-6 rounded-xl w-full max-w-3xl mx-2">
        <h1 className="text-3xl text-center mb-4">⚽ Quinielas MVP ⚽</h1>

         {!isAdmin && fechaCierre && (
  <div className="mb-4 text-center bg-gray-700 p-3 rounded">
    <div className="text-sm text-gray-300">
      📅 Cierre de quiniela
    </div>
    <div className="font-bold text-yellow-400">
      {formatearFecha(fechaCierre)}
    </div>
  </div>
)}

         {isAdmin && (
  <div className="mb-4 bg-gray-700 p-4 rounded">
    <label className="block mb-2 font-semibold">
      Fecha y hora de cierre
    </label>
    <input
      type="datetime-local"
      value={fechaCierre}
      onChange={e => {
        setFechaCierre(e.target.value)
        localStorage.setItem("fechaCierre", e.target.value)
      }}
      className="w-full p-2 bg-gray-600 rounded"
    />
  </div>
)}
   
        {isAdmin && (
          <button
            onClick={exportarQuinielas}
            className="w-full bg-purple-600 py-2 mb-4"
          >
            Exportar quinielas
          </button>
        )}

        {isAdmin && (
  <button
    onClick={borrarQuinielas}
    className="w-full bg-red-700 hover:bg-red-600 py-2 mb-6 rounded font-bold"
  >
    Borrar quinielas anteriores
  </button>
)}

        {folio && (
          <div className="text-center text-green-400 mb-2">
            Folio: {folio}
          </div>
        )}

        {error && (
          <div className="text-center text-red-400 mb-2">{error}</div>
        )}

        <input
          value={nombre}
          disabled={confirmado}
          onChange={e => setNombre(e.target.value)}
          placeholder="Nombre"
          className="w-full p-3 mb-4 bg-gray-700 rounded"
        />

        {partidos.map(p => (
          <div key={p.id} className="mb-4 bg-gray-700 p-4 rounded">
            <div className="flex gap-2 mb-2">
              {isAdmin ? (
                <>
                  <input
                    value={p.local}
                    onChange={e =>
                      actualizarPartido(p.id, "local", e.target.value)
                    }
                    className="bg-gray-600 w-1/2 px-2"
                  />
                  <span>vs</span>
                  <input
                    value={p.visitante}
                    onChange={e =>
                      actualizarPartido(p.id, "visitante", e.target.value)
                    }
                    className="bg-gray-600 w-1/2 px-2"
                  />
                </>
              ) : (
                <span>{p.local} vs {p.visitante}</span>
              )}
            </div>

            <div className="flex gap-2">
              {["L", "E", "V"].map(op => (
                <button
                  key={op}
                  onClick={() => toggleSeleccion(p.id, op)}
                  disabled={confirmado}
                  className={`flex-1 py-2 ${
                    selecciones[p.id]?.includes(op)
                      ? "bg-blue-500"
                      : "bg-gray-600"
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
          </div>
        ))}

        {!isAdmin && quinielaCerrada() && (
  <div className="mb-4 text-center text-red-400 font-bold">
    ⛔ La quiniela está cerrada
  </div>
)}

<div className="mb-4 bg-gray-700 p-4 rounded text-center">
  <div className="text-sm text-gray-300">
    Costo base por quiniela: ${costoBase}
  </div>

  <div className="text-lg font-bold mt-1">
    Quinielas generadas: {totalQuinielas}
  </div>

  <div className="text-xl text-green-400 font-bold mt-1">
    Total a pagar: ${costoTotal}
  </div>
</div>

{!isAdmin && (
  <button
    onClick={confirmarQuiniela}
    disabled={confirmado || quinielaCerrada()}
    className="w-full mt-4 bg-green-600 py-3 rounded font-bold"
  >
    {confirmado
      ? "Quiniela Confirmada"
      : "Confirmar Quiniela"}
  </button>
)}

        {confirmado && (
          <button
            onClick={nuevaQuiniela}
            className="w-full mt-2 bg-blue-600 py-2 rounded"
          >
            Registrar nueva quiniela
          </button>
        )}
        <div className="mt-8 pt-4 border-t border-gray-600 text-center text-xs text-gray-400">
  © {new Date().getFullYear()} Quinielas MVP. Desarrollado por Wesker77. Todos los derechos reservados.
</div>

      </div>
    </div>
  )
}
