import { useCallback, useEffect, useMemo, useState } from "react";
import { scoreProjects, type Options } from "./lib/scoring";
import { initialState, load, persist, type AppState } from "./lib/storage";
import type { Project } from "./lib/types";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Controls } from "./components/Controls";
import { RankingTable } from "./components/RankingTable";
import { Breakdown } from "./components/Breakdown";
import { ProjectForm } from "./components/ProjectForm";
import { Method, Footer } from "./components/Method";
import { Modal } from "./components/Modal";

type Dialog = { kind: "none" } | { kind: "form"; id?: string } | { kind: "bd"; id: string };

export default function App() {
  const [s, setS] = useState<AppState>(load);
  const [saved, setSaved] = useState(true);
  const [query, setQuery] = useState("");
  const [dlg, setDlg] = useState<Dialog>({ kind: "none" });

  useEffect(() => { setSaved(persist(s)); }, [s]);
  const set = (patch: Partial<AppState>) => setS((x) => ({ ...x, ...patch }));
  const close = useCallback(() => setDlg({ kind: "none" }), []);

  const opts: Options = useMemo(() => ({
    decisionDate: s.date, weights: s.weights,
    capexCap: s.capC === "" ? Infinity : Number(s.capC) * 1000,
    engCap: s.capE === "" ? Infinity : Number(s.capE),
  }), [s.date, s.weights, s.capC, s.capE]);
  const res = useMemo(() => scoreProjects(s.projects, opts), [s.projects, opts]);
  const areas = useMemo(() => [...new Set(s.projects.map((p) => p.area).filter(Boolean))], [s.projects]);

  const save = (p: Omit<Project, "id" | "mock">) => {
    if (dlg.kind === "form" && dlg.id) set({ projects: s.projects.map((x) => (x.id === dlg.id ? { ...x, ...p } : x)) });
    else set({ projects: [...s.projects, { ...p, id: "m" + Date.now(), mock: true }] });
    close();
  };

  return (
    <>
      <Header query={query} onQuery={setQuery} date={s.date} />
      <main>
        <Hero res={res} capsOn={s.capC !== "" || s.capE !== ""} onAdd={() => setDlg({ kind: "form" })} onOpen={(id) => setDlg({ kind: "bd", id })} />
        <div className="wrap workspace">
          <Controls s={s} set={set} saved={saved} onResetAll={() => { setS(initialState()); setQuery(""); }} />
          <RankingTable res={res} query={query}
            onOpen={(id) => setDlg({ kind: "bd", id })}
            onEdit={(id) => setDlg({ kind: "form", id })}
            onDelete={(id) => set({ projects: s.projects.filter((p) => p.id !== id) })} />
        </div>
        <Method />
      </main>
      <Footer />

      <Modal open={dlg.kind === "form"} onClose={close} labelledBy="form-title">
        {dlg.kind === "form" && (
          <ProjectForm key={dlg.id ?? "new"} editing={s.projects.find((p) => p.id === dlg.id)} all={s.projects}
            opts={opts} areas={areas} onSave={save} onClose={close} />
        )}
      </Modal>
      <Modal open={dlg.kind === "bd"} onClose={close} labelledBy="bd-title">
        {dlg.kind === "bd" && (
          <Breakdown res={res} id={dlg.id} weights={s.weights} onClose={close} onEdit={() => setDlg({ kind: "form", id: dlg.id })} />
        )}
      </Modal>
    </>
  );
}
