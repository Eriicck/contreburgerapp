// La calculadora de costos tal cual estaba, pero sólo para el dueño.
// (Sigue guardando sus datos en el navegador, como antes.)
import SoloDueno from './SoloDueno.jsx';
import Calculadora from './Calculadora.jsx';

export default function CalculadoraPrivada() {
  return <SoloDueno><Calculadora /></SoloDueno>;
}
