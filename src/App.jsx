import { useEffect, useState } from "react";
import "./App.css";

const procesosIniciales = [
  { id: 1, nombre: "P1", burst: 5, restante: 5, estado: "Listo" },
  { id: 2, nombre: "P2", burst: 3, restante: 3, estado: "Listo" },
  { id: 3, nombre: "P3", burst: 7, restante: 7, estado: "Listo" },
];

function ordenarProcesos(procesos, algoritmo) {
  if (algoritmo === "SJF") {
    return [...procesos].sort((a, b) => a.burst - b.burst);
  }
  return [...procesos];
}

function App() {
  const [algoritmo, setAlgoritmo] = useState("FCFS");
  const [procesosBase, setProcesosBase] = useState(procesosIniciales);
  const [procesos, setProcesos] = useState(procesosIniciales);
  const [indiceActual, setIndiceActual] = useState(0);
  const [finalizado, setFinalizado] = useState(false);
  const [tiempoPorTurno, setTiempoPorTurno] = useState(2);
  const [timeline, setTimeline] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [autoPlay, setAutoPlay] = useState(false);

  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoBurst, setNuevoBurst] = useState("");

  useEffect(() => {
    if (!autoPlay || finalizado) return;

    const intervalo = setInterval(() => {
      siguientePaso();
    }, 1200);

    return () => clearInterval(intervalo);
  });

  const reiniciar = () => {
    const ordenados = ordenarProcesos(procesosIniciales, algoritmo);
    setProcesosBase(procesosIniciales);
    setProcesos(ordenados);
    setIndiceActual(0);
    setFinalizado(false);
    setTimeline([]);
    setHistorial([]);
    setAutoPlay(false);
  };

  const cambiarAlgoritmo = (valor) => {
    setAlgoritmo(valor);
    const ordenados = ordenarProcesos(procesosBase, valor);
    setProcesos(ordenados);
    setIndiceActual(0);
    setFinalizado(false);
    setTimeline([]);
    setHistorial([]);
    setAutoPlay(false);
  };

  const agregarProceso = () => {
    if (!nuevoNombre.trim() || Number(nuevoBurst) <= 0) {
      alert("Ingresa un nombre y un tiempo de ejecución válido.");
      return;
    }

    const nuevoProceso = {
      id: Date.now(),
      nombre: nuevoNombre.trim(),
      burst: Number(nuevoBurst),
      restante: Number(nuevoBurst),
      estado: "Listo",
    };

    const nuevaBase = [...procesosBase, nuevoProceso];
    setProcesosBase(nuevaBase);
    setProcesos(ordenarProcesos(nuevaBase, algoritmo));
    setNuevoNombre("");
    setNuevoBurst("");
    setIndiceActual(0);
    setFinalizado(false);
    setTimeline([]);
    setHistorial([`Se agregó el proceso ${nuevoProceso.nombre}.`]);
    setAutoPlay(false);
  };

  const siguientePasoNormal = () => {
    const procesoActual = procesos[indiceActual];

    setTimeline((prev) => [...prev, procesoActual.nombre]);
    setHistorial((prev) => [
      ...prev,
      `Paso ${prev.length + 1}: ${procesoActual.nombre} entra a ejecución y completa su tiempo de ejecución.`,
    ]);

    const nuevosProcesos = procesos.map((proceso, index) => {
      if (index < indiceActual) {
        return { ...proceso, estado: "Terminado", restante: 0 };
      }

      if (index === indiceActual) {
        return { ...proceso, estado: "Ejecutando" };
      }

      return { ...proceso, estado: "Listo" };
    });

    setProcesos(nuevosProcesos);

    if (indiceActual === procesos.length - 1) {
      setTimeout(() => {
        setProcesos((prevProcesos) =>
          prevProcesos.map((proceso) => ({
            ...proceso,
            estado: "Terminado",
            restante: 0,
          }))
        );
        setHistorial((prev) => [...prev, "Todos los procesos han terminado."]);
        setFinalizado(true);
        setAutoPlay(false);
      }, 700);
    } else {
      setIndiceActual(indiceActual + 1);
    }
  };

  const siguientePasoRR = () => {
    if (procesos.every((p) => p.restante === 0)) {
      setFinalizado(true);
      setAutoPlay(false);
      return;
    }

    let index = indiceActual;

    while (procesos[index].restante === 0) {
      index = (index + 1) % procesos.length;
    }

    const procesoActual = procesos[index];
    const tiempoEjecutado = Math.min(tiempoPorTurno, procesoActual.restante);
    const nuevoRestante = Math.max(procesoActual.restante - tiempoPorTurno, 0);

    setTimeline((prev) => [...prev, procesoActual.nombre]);

    setHistorial((prev) => [
      ...prev,
      `Paso ${prev.length + 1}: ${procesoActual.nombre} usa ${tiempoEjecutado} unidad(es) de CPU en su turno. ${
        nuevoRestante === 0
          ? "El proceso termina."
          : `Le quedan ${nuevoRestante} unidad(es), vuelve a la cola.`
      }`,
    ]);

    const nuevosProcesos = procesos.map((proceso, i) => {
      if (i === index) {
        return {
          ...proceso,
          restante: nuevoRestante,
          estado: nuevoRestante === 0 ? "Terminado" : "Ejecutando",
        };
      }

      return {
        ...proceso,
        estado: proceso.restante === 0 ? "Terminado" : "Listo",
      };
    });

    setProcesos(nuevosProcesos);

    if (nuevosProcesos.every((p) => p.restante === 0)) {
      setFinalizado(true);
      setHistorial((prev) => [...prev, "Todos los procesos han terminado."]);
      setAutoPlay(false);
      return;
    }

    let siguienteIndex = (index + 1) % procesos.length;

    while (nuevosProcesos[siguienteIndex].restante === 0) {
      siguienteIndex = (siguienteIndex + 1) % procesos.length;
    }

    setIndiceActual(siguienteIndex);
  };

  const siguientePaso = () => {
    if (finalizado || procesos.length === 0) return;

    if (algoritmo === "RR") {
      siguientePasoRR();
    } else {
      siguientePasoNormal();
    }
  };

  const descripcionAlgoritmo = {
    FCFS: "FCFS ejecuta los procesos en el orden en que llegan.",
    SJF: "SJF ejecuta primero el proceso con menor tiempo de ejecución.",
    RR: "Round Robin asigna a cada proceso un tiempo por turno y luego pasa al siguiente.",
  };

  const procesosTerminados = procesos.filter((p) => p.estado === "Terminado").length;

  return (
    <div className="container">
      <h1>Simulador de Planificación de Procesos</h1>

      <div className="info-card">
        <h3>Descripción</h3>
        <p>{descripcionAlgoritmo[algoritmo]}</p>
      </div>

      <div className="panel">
        <h3>Agregar proceso</h3>
        <input
          type="text"
          placeholder="Nombre: P4"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
        />
        <input
          type="number"
          min="1"
          placeholder="Tiempo"
          value={nuevoBurst}
          onChange={(e) => setNuevoBurst(e.target.value)}
        />
        <button onClick={agregarProceso}>Agregar proceso</button>
      </div>

      <label>Selecciona algoritmo: </label>
      <select value={algoritmo} onChange={(e) => cambiarAlgoritmo(e.target.value)}>
        <option value="FCFS">FCFS</option>
        <option value="SJF">SJF</option>
        <option value="RR">Round Robin</option>
      </select>

      {algoritmo === "RR" && (
        <div>
          <label>Tiempo por turno: </label>
          <input
            type="number"
            min="1"
            value={tiempoPorTurno}
            onChange={(e) => setTiempoPorTurno(Number(e.target.value))}
          />
        </div>
      )}

      <h2>Algoritmo actual: {algoritmo}</h2>

      <button onClick={siguientePaso}>Siguiente paso</button>
      <button onClick={() => setAutoPlay(!autoPlay)}>
        {autoPlay ? "Pausar" : "Auto-play"}
      </button>
      <button onClick={reiniciar}>Reiniciar</button>

      {finalizado && <h3 className="success">Simulación finalizada</h3>}

      <div className="metrics">
        <div>
          <strong>Total procesos:</strong> {procesos.length}
        </div>
        <div>
          <strong>Terminados:</strong> {procesosTerminados}
        </div>
        <div>
          <strong>Pasos ejecutados:</strong> {timeline.length}
        </div>
      </div>

      <div className="gantt">
        <h3>Línea de tiempo</h3>
        <div className="gantt-bar">
          {timeline.length === 0 ? (
            <p>Aún no hay ejecución.</p>
          ) : (
            timeline.map((p, i) => (
              <div key={i} className="gantt-item">
                {p}
              </div>
            ))
          )}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Proceso</th>
            <th>Tiempo de ejecución</th>
            <th>Tiempo restante</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {procesos.map((p) => (
            <tr key={p.id} className={p.estado.toLowerCase()}>
              <td>{p.nombre}</td>
              <td>{p.burst}</td>
              <td>{p.restante}</td>
              <td>{p.estado}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="historial">
        <h3>Historial de pasos</h3>
        {historial.length === 0 ? (
          <p>Aún no hay pasos ejecutados.</p>
        ) : (
          <ol>
            {historial.map((paso, index) => (
              <li key={index}>{paso}</li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export default App;