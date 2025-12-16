import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function App() {
  const [rootMsg, setRootMsg] = useState("");
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  const [newName, setNewName] = useState("");

  async function fetchRoot() {
    setError("");
    try {
      const res = await fetch(`${API_URL}/`);
      const text = await res.text();
      setRootMsg(text);
    } catch (e) {
      setError(`Falha ao chamar GET /: ${e.message}`);
    }
  }

  async function fetchItems() {
    setLoadingItems(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/items`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setItems(data);
    } catch (e) {
      setError(`Falha ao chamar GET /items: ${e.message}`);
    } finally {
      setLoadingItems(false);
    }
  }

  async function addItem(e) {
    e.preventDefault();
    if (!newName.trim()) return;

    setPosting(true);
    setError("");
    try {
      const payload = { id: Date.now(), name: newName.trim() };

      const res = await fetch(`${API_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      // sua API não persiste, então atualizo a lista local só pra “testar”
      setItems((prev) => [...prev, data.item]);
      setNewName("");
      alert(data.message);
    } catch (e) {
      setError(`Falha ao chamar POST /items: ${e.message}`);
    } finally {
      setPosting(false);
    }
  }

  useEffect(() => {
    fetchRoot();
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 720, margin: "0 auto" }}>
      <h1>Teste da API (Express)</h1>

      <div style={{ marginTop: 12, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
          <strong>API URL:</strong>
          <code>{API_URL}</code>
        </div>

        <div style={{ marginTop: 12 }}>
          <button onClick={fetchRoot}>Re-testar GET /</button>
          <p style={{ marginTop: 8 }}>
            <strong>Resposta:</strong> {rootMsg || "(vazio)"}
          </p>
        </div>
      </div>

      <div style={{ marginTop: 16, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Items</h2>
          <button onClick={fetchItems} disabled={loadingItems}>
            {loadingItems ? "Carregando..." : "Recarregar GET /items"}
          </button>
        </div>

        {items.length === 0 ? (
          <p style={{ marginTop: 12 }}>(nenhum item)</p>
        ) : (
          <ul style={{ marginTop: 12 }}>
            {items.map((it) => (
              <li key={it.id}>
                <strong>{it.id}</strong> — {it.name}
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={addItem} style={{ marginTop: 16, display: "flex", gap: 8 }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome do novo item"
            style={{ flex: 1, padding: 8 }}
          />
          <button type="submit" disabled={posting}>
            {posting ? "Enviando..." : "POST /items"}
          </button>
        </form>
        <small style={{ display: "block", marginTop: 8, opacity: 0.8 }}>
          Obs.: sua API não salva em banco; o item é adicionado só no estado do front pra fins de teste.
        </small>
      </div>

      {error && (
        <div style={{ marginTop: 16, padding: 12, border: "1px solid #f5c2c7", background: "#f8d7da", borderRadius: 8 }}>
          <strong>Erro:</strong> {error}
          <div style={{ marginTop: 8, fontSize: 13 }}>
            Dica: confira se a API está rodando em <code>http://localhost:3000</code> e se o CORS está ativo.
          </div>
        </div>
      )}
    </div>
  );
}
