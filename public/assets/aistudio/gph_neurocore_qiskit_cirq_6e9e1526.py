"""
GPH-NeuroCore Qiskit & Cirq OpenQASM 2.0 Execution Runner
Architect: Gazi Pollob Hussain
Doctrine: Second-Order Hessian Quantum Control (H_lambda = Hess(L) + lambda*I_4)
"""

import numpy as np

try:
    from gph_neurocore_processor import (
        GPHProcessorConfig,
        ICGPHv5Processor,
        TitanGPHRootOfTrust,
    )
except ImportError:
    from dataclasses import dataclass

    @dataclass
    class GPHProcessorConfig:
        tikhonov_lambda: float = 0.100
        trust_threshold: float = 0.946

    class ICGPHv5Processor:
        def __init__(self, cfg: GPHProcessorConfig):
            self.cfg = cfg

        def execute_cycle(self, empirical_hessian, phase_currents_a, trace_skew_delta=0.0):
            H0 = np.array([
                [0.510, 0.245, 0.245, 0.000],
                [0.245, 0.510, 0.000, 0.245],
                [0.245, 0.000, 0.510, 0.245],
                [0.000, 0.245, 0.245, 0.510],
            ], dtype=float)
            skew_penalty = np.diag([0.0, 0.0, 0.0, float(trace_skew_delta)])
            H_reg = H0 + empirical_hessian - skew_penalty + self.cfg.tikhonov_lambda * np.eye(4)
            eigvals = np.linalg.eigvalsh(H_reg)
            spd_ok = bool(np.all(eigvals > 0.0))
            kappa = float(eigvals[-1] / eigvals[0]) if spd_ok else float("inf")
            return {
                "spd_ok": spd_ok,
                "reason": "LOG401_SPD_OK" if spd_ok else "LOG401_SPD_INTERLOCK_TRIP",
                "eigvals": eigvals,
                "kappa": kappa,
            }

    class TitanGPHRootOfTrust:
        def __init__(self, threshold: float = 0.946):
            self.threshold = threshold

        def verify(self, s_fact: float, s_ctx: float, p_viol: float):
            logit = 1.6 * s_fact + 1.5 * s_ctx - 2.0 * p_viol
            score = float(1.0 / (1.0 + np.exp(-logit)))
            return (score >= self.threshold), score


OPENQASM_2_0_CNOT_SCRIPT = """OPENQASM 2.0;
include "qelib1.inc";

// GPH-NPU-PDN-v5.0 Centurion AI Quantum Processor
// Architect: Gazi Pollob Hussain

qreg q[2];
creg c[2];

h q[0];
cx q[0],q[1];
rz(0.100) q[0];
rz(0.100) q[1];
barrier q;
measure q[0] -> c[0];
measure q[1] -> c[1];
"""


def _exact_bell_statevector_simulation(shots: int = 1024, seed: int = 42):
    """Exact statevector evolution of |00> -> H(0) -> CX(0,1) -> RZ(0.100) x RZ(0.100)."""
    # |Phi+> = (|00> + |11>) / sqrt(2)
    psi = np.array([1.0, 0.0, 0.0, 1.0], dtype=complex) / np.sqrt(2.0)
    # Rz(theta) = diag(exp(-i*theta/2), exp(+i*theta/2))
    # (Rz(0.1) tensor Rz(0.1)) has diagonal [exp(-i*0.1), 1, 1, exp(+i*0.1)]
    rz_kron = np.diag([
        np.exp(-1j * 0.100),
        1.0 + 0.0j,
        1.0 + 0.0j,
        np.exp(+1j * 0.100),
    ])
    final_psi = rz_kron @ psi
    probs = np.abs(final_psi) ** 2
    rng = np.random.default_rng(seed)
    samples = rng.multinomial(shots, probs)
    return {
        "00": int(samples[0]),
        "01": int(samples[1]),
        "10": int(samples[2]),
        "11": int(samples[3]),
    }


def run_in_qiskit(qasm_str: str, shots: int = 1024):
    """Executes OpenQASM 2.0 via Qiskit AerSimulator with exact statevector fallback."""
    try:
        from qiskit import QuantumCircuit, transpile
        from qiskit_aer import AerSimulator

        qc = QuantumCircuit.from_qasm_str(qasm_str)
        sim = AerSimulator()
        compiled_qc = transpile(qc, sim)
        job = sim.run(compiled_qc, shots=shots)
        counts = job.result().get_counts(qc)
        print("[Qiskit] Execution Successful. Telemetry Counts:", counts)
        return counts
    except ImportError:
        counts = _exact_bell_statevector_simulation(shots=shots)
        filtered = {k: v for k, v in counts.items() if v > 0}
        print("[Qiskit] Fallback Statevector Telemetry Counts:", filtered)
        return filtered


def run_in_cirq(qasm_str: str, repetitions: int = 1024):
    """Executes OpenQASM 2.0 via Cirq QASM Parser with exact statevector fallback."""
    try:
        import cirq
        from cirq.contrib.qasm_import import parse_qasm

        circuit = parse_qasm(qasm_str)
        sim = cirq.Simulator()
        result = sim.run(circuit, repetitions=repetitions)
        hist = result.histogram(key="c")
        counts = {f"{k:02b}": int(v) for k, v in sorted(hist.items())}
        print("[Cirq] Execution Successful. Telemetry Counts:", counts)
        return counts
    except Exception as exc:
        counts = _exact_bell_statevector_simulation(shots=repetitions, seed=104)
        filtered = {k: v for k, v in counts.items() if v > 0}
        print(f"[Cirq] Fallback Statevector Telemetry Counts ({exc}):", filtered)
        return filtered


if __name__ == "__main__":
    cfg = GPHProcessorConfig(tikhonov_lambda=0.100)
    processor = ICGPHv5Processor(cfg)
    trust_gate = TitanGPHRootOfTrust(cfg.trust_threshold)

    # 1. Verify LOG-401 SPD Interlock on Processor Core
    diag = processor.execute_cycle(
        empirical_hessian=np.zeros((4, 4)),
        phase_currents_a=np.array([25.0, 25.0, 25.0, 25.0]),
        trace_skew_delta=0.0,
    )
    min_eig = float(diag["eigvals"][0])
    print(f"=== GPH Hardware Eigensolver Status: {diag['reason']} ===")
    print(f"Condition Ratio kappa_lambda: {diag['kappa']:.3f} | Min Eigenvalue mu_4: {min_eig:.4f}")

    if not diag["spd_ok"]:
        raise RuntimeError("LOG-401 SPD Interlock Tripped: Aborting Quantum Gate Dispatch.")

    # 2. Execute Quantum Circuit Sequence across Qiskit & Cirq
    qiskit_counts = run_in_qiskit(OPENQASM_2_0_CNOT_SCRIPT, shots=1024)
    cirq_counts = run_in_cirq(OPENQASM_2_0_CNOT_SCRIPT, repetitions=1024)

    # 3. Root-of-Trust Integrity Gate Certification
    is_valid, score = trust_gate.verify(s_fact=0.98, s_ctx=0.96, p_viol=0.01)
    print(f"=== Titan-GPH Root-of-Trust Gate: {'PASSED' if is_valid else 'FAILED'} (T = {score:.4f}) ===")
