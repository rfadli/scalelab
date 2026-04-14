"use client";
import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Page() {
  // ✅ LOAD DATA
  const [data, setData] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("scalelab_data");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [form, setForm] = useState<any>({});

  // ✅ SAVE DATA
  useEffect(() => {
    localStorage.setItem("scalelab_data", JSON.stringify(data));
  }, [data]);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🧠 CALCULATION ENGINE
  const calculate = (item: any) => {
    const revenue = item.price * item.orders;

    const feeAmount = (item.fee / 100) * revenue;

    const profit =
      revenue -
      item.cost * item.orders -
      item.adSpend -
      feeAmount;

    const roas = item.adSpend > 0 ? revenue / item.adSpend : 0;

    // ✅ BEP ROAS
    const margin =
      item.price > 0
        ? (item.price -
            item.cost -
            (item.fee / 100) * item.price) /
          item.price
        : 0;

    const bepRoas =
      margin > 0 && !isNaN(margin) ? 1 / margin : 0;

    let status = "";
    let nextBudget = item.adSpend;
    let color = "";

    if (roas > bepRoas * 1.5) {
      status = "WINNER 🚀";
      nextBudget = item.adSpend * 1.3;
      color = "text-green-500";
    } else if (roas > bepRoas) {
      status = "GROW ⚖️";
      nextBudget = item.adSpend * 1.15;
      color = "text-yellow-500";
    } else {
      status = "STOP ❌";
      nextBudget = 0;
      color = "text-red-500";
    }

    return { revenue, profit, roas, bepRoas, status, nextBudget, color };
  };

  // 🤖 AI INSIGHT
  const generateInsights = () => {
    if (data.length === 0) return ["Belum ada data"];

    const insights: string[] = [];

    data.forEach((item) => {
      const r = calculate(item);

      if (r.roas > r.bepRoas * 1.5) {
        insights.push(`🚀 ${item.product} siap SCALE`);
      } else if (r.roas > r.bepRoas) {
        insights.push(`⚖️ ${item.product} masih aman`);
      } else {
        insights.push(`❌ ${item.product} di bawah BEP`);
      }

      if (item.clicks > 50 && item.orders === 0) {
        insights.push(
          `⚠️ ${item.product} banyak klik tapi tidak ada order`
        );
      }
    });

    return insights;
  };

  // ➕ ADD DATA
  const handleSubmit = () => {
    const newItem = {
      product: form.product || "",
      price: Number(form.price || 0),
      cost: Number(form.cost || 0),
      adSpend: Number(form.adSpend || 0),
      clicks: Number(form.clicks || 0),
      orders: Number(form.orders || 0),
      impressions: Number(form.impressions || 0),
      fee: Number(form.fee || 0),
    };

    setData([...data, newItem]);
  };

  // 📈 CHART DATA
  const chartData = data.map((item, i) => {
    const r = calculate(item);
    return {
      name: item.product || `P${i + 1}`,
      roas: r.roas,
      profit: r.profit,
    };
  });

  const totalProfit = data.reduce(
    (acc, item) => acc + calculate(item).profit,
    0
  );

  return (
    <div className="flex min-h-screen">
      {/* SIDEBAR */}
      <div className="w-64 bg-black text-white p-6 space-y-4">
        <h1 className="text-2xl font-bold">ScaleLab</h1>

        <div className="space-y-2">
          <p className="opacity-80">Dashboard</p>
          <p className="opacity-50">Products</p>
          <p className="opacity-50">Analytics</p>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("scalelab_data");
            setData([]);
          }}
          className="bg-red-500 w-full p-2 rounded mt-4"
        >
          Reset Data
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 bg-gray-100 p-6 space-y-6">
        <h2 className="text-3xl font-bold">Dashboard</h2>

        {/* SUMMARY */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl shadow">
            <p className="text-gray-500">Profit</p>
            <h2 className="text-2xl font-bold">
              {Math.round(totalProfit)}
            </h2>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow">
            <p className="text-gray-500">Products</p>
            <h2 className="text-2xl font-bold">{data.length}</h2>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow">
            <p className="text-gray-500">Status</p>
            <h2 className="text-2xl font-bold">Active</h2>
          </div>
        </div>

        {/* CHART */}
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-bold mb-4">Performance Chart</h3>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="roas" />
              <Line type="monotone" dataKey="profit" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* AI INSIGHT */}
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-bold mb-4">AI Insights</h3>

          <div className="space-y-2">
            {generateInsights().map((insight, i) => (
              <p key={i}>{insight}</p>
            ))}
          </div>
        </div>

        {/* INPUT */}
        <div className="bg-white p-6 rounded-2xl shadow grid grid-cols-2 gap-4">
          <input className="border p-2 rounded" name="product" placeholder="Product" onChange={handleChange} />
          <input className="border p-2 rounded" name="price" placeholder="Price" onChange={handleChange} />
          <input className="border p-2 rounded" name="cost" placeholder="Cost" onChange={handleChange} />
          <input className="border p-2 rounded" name="adSpend" placeholder="Ad Spend" onChange={handleChange} />
          <input className="border p-2 rounded" name="clicks" placeholder="Clicks" onChange={handleChange} />
          <input className="border p-2 rounded" name="orders" placeholder="Orders" onChange={handleChange} />
          <input className="border p-2 rounded" name="fee" placeholder="Shopee Fee (%)" onChange={handleChange} />

          <button
            onClick={handleSubmit}
            className="col-span-2 bg-black text-white p-3 rounded-xl"
          >
            Add Data
          </button>
        </div>

        {/* PRODUCT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.map((item, i) => {
            const r = calculate(item);
            return (
              <div key={i} className="bg-white p-5 rounded-2xl shadow">
                <h3 className="text-xl font-bold">{item.product}</h3>

                <p>ROAS: {isNaN(r.roas) ? 0 : r.roas.toFixed(2)}</p>
                <p>BEP ROAS: {isNaN(r.bepRoas) ? 0 : r.bepRoas.toFixed(2)}</p>
                <p>Profit: {isNaN(r.profit) ? 0 : r.profit}</p>

                <p className={r.color}>{r.status}</p>

                <p className="font-bold">
                  Next Budget: {Math.round(r.nextBudget)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}