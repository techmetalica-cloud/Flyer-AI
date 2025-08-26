
import React, { useRef, useState, useEffect } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function App(){
  const [fileData, setFileData] = useState(null);
  const [title, setTitle] = useState("Título impactante do panfleto");
  const [subtitle, setSubtitle] = useState("Subtítulo com promessa clara e benefício direto ao cliente.");
  const [bullets, setBullets] = useState(["Projeto e ART inclusos","Garantia com suporte","Instalação rápida"]);
  const [cta, setCta] = useState("Peça seu orçamento agora");
  const [contact, setContact] = useState("(11) 98531-5976 • dimensaocoberturas.com.br");
  const [history, setHistory] = useState([]);
  const canvasRef = useRef(null);

  useEffect(()=>{
    // load history from localStorage
    try{
      const raw = localStorage.getItem("flyer_history");
      if(raw) setHistory(JSON.parse(raw));
    }catch(e){}
  },[]);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if(!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFileData(reader.result);
      const newItem = { id: Date.now(), name: f.name, data: reader.result };
      const next = [newItem, ...history].slice(0,10);
      setHistory(next);
      localStorage.setItem("flyer_history", JSON.stringify(next));
    };
    reader.readAsDataURL(f);
  };

  const suggestHeuristic = () => {
    setTitle("Cobertura para garagens — Proteção, beleza e valor");
    setSubtitle("Soluções moduladas para condomínios, instalação rápida e aprovação facilitada.");
    setBullets(["Projeto técnico e ART","Financiamento em até 60x","Garantia e suporte técnico"]);
    setCta("Fale com um especialista agora");
  };

  const exportPNG = async () => {
    const node = canvasRef.current;
    if(!node) return;
    const canvas = await html2canvas(node, { scale: 2, backgroundColor: null });
    const data = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = data; a.download = "panfleto.png"; document.body.appendChild(a); a.click(); a.remove();
  };

  const exportPDF = async () => {
    const node = canvasRef.current;
    if(!node) return;
    const canvas = await html2canvas(node, { scale: 2, backgroundColor: "#ffffff" });
    const imgData = canvas.toDataURL("image/jpeg", 0.96);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const imgWidth = pageWidth;
    const imgHeight = canvas.height * imgWidth / canvas.width;
    const y = (297 - imgHeight) / 2;
    pdf.addImage(imgData, 'JPEG', 0, Math.max(0,y), imgWidth, imgHeight, undefined, 'FAST');
    pdf.save("panfleto.pdf");
  };

  return (
    <div className="app" style={{display:'flex',gap:18}}>
      <div className="controls card">
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          <div className="row">
            <input className="inputFile" type="file" accept="image/*,application/pdf" onChange={onFile} />
          </div>
          <div>
            <button className="button" onClick={suggestHeuristic}>Sugerir melhorias (heurísticas)</button>
          </div>
          <div>
            <label className="small">Título</label>
            <textarea value={title} onChange={e=>setTitle(e.target.value)} />
          </div>
          <div>
            <label className="small">Subtítulo</label>
            <textarea value={subtitle} onChange={e=>setSubtitle(e.target.value)} />
          </div>
          <div>
            <label className="small">Bullets (uma linha cada)</label>
            <textarea value={bullets.join("\n")} onChange={e=>setBullets(e.target.value.split("\n"))} />
          </div>
          <div>
            <label className="small">CTA</label>
            <input value={cta} onChange={e=>setCta(e.target.value)} />
          </div>
          <div>
            <label className="small">Contato</label>
            <input value={contact} onChange={e=>setContact(e.target.value)} />
          </div>

          <div style={{display:'flex',gap:8,marginTop:8}}>
            <button className="button" onClick={exportPNG}>Exportar PNG</button>
            <button className="button" onClick={exportPDF}>Exportar PDF</button>
          </div>

          <div style={{marginTop:12}}>
            <div className="small">Histórico de uploads</div>
            <ul style={{paddingLeft:16}}>
              {history.map(h=> <li key={h.id} style={{marginTop:6}}><a href={h.data} target="_blank" rel="noreferrer">{h.name}</a></li>)}
            </ul>
          </div>

        </div>
      </div>

      <div className="previewWrap">
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
            <div style={{fontWeight:700}}>Preview • 1 página (A4)</div>
            <div className="small">Pronto para exportar</div>
          </div>

          <div ref={canvasRef} className="previewInner" style={{position:'relative'}}>
            {/* Background image or gradient */}
            <div style={{position:'absolute',inset:0,background:fileData?`url(${fileData}) center/cover no-repeat`:'linear-gradient(135deg,#f0f9ff,#eef2ff)'}} />

            {/* Scrim */}
            <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.25) 100%)'}} />

            <div className="brand" style={{background:'#0ea5e9',color:'#fff'}}>Dimensão Coberturas</div>

            <div className="title" style={{fontFamily:'Poppins, Inter'}}> {title} </div>
            <div className="subtitle">{subtitle}</div>

            <div className="bullets" style={{background:'rgba(0,0,0,0.18)',padding:14,borderRadius:12}}>
              <ul style={{margin:0,paddingLeft:18}}>
                {bullets.map((b,i)=> <li key={i} style={{marginBottom:8}}>{b}</li>)}
              </ul>
            </div>

            <div className="cta">
              <button style={{padding:'12px 18px',borderRadius:12,border:0,background:'#22c55e',color:'#fff',fontWeight:700}}>{cta}</button>
            </div>

            <div className="contact" style={{background:'rgba(14,165,233,0.9)',padding:'10px 12px',borderRadius:10,color:'#fff'}}>{contact}</div>

          </div>
        </div>
      </div>
    </div>
  );
}
