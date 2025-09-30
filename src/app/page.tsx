"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
}

// DTO de saída para status
interface PaymentStatusResponse {
  paymentId: string;
  status: string;
}

// DTO completo de pagamento
interface PaymentResponse {
  id: string;
  amount: number;
  description: string;
  email: string;
  status: string;
  pixCode?: string;
  qrCodeBase64?: string;
}

const products: Product[] = [
  { id: 1, name: "Curso de React", price: 200, description: "Aprenda React do zero", image: "/react.png" },
  { id: 2, name: "Curso de Node.js", price: 300, description: "Backend com Node.js", image: "/node.png" },
  { id: 3, name: "Curso de Python", price: 250, description: "Python para Data Science", image: "/p.png" },
];

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  dx: number;
  dy: number;
}

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [payment, setPayment] = useState<PaymentResponse | null>(null);
  const [status, setStatus] = useState<PaymentStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [stars, setStars] = useState<Star[]>([]);

  // Inicializa estrelas
  useEffect(() => {
    const initialStars: Star[] = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      dx: (Math.random() - 0.5) * 0.1,
      dy: (Math.random() - 0.5) * 0.1,
    }));
    setStars(initialStars);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setStars((prevStars) =>
        prevStars.map((star) => {
          let newX = star.x + star.dx;
          let newY = star.y + star.dy;
          if (newX < 0 || newX > 100) star.dx *= -1;
          if (newY < 0 || newY > 100) star.dy *= -1;
          return { ...star, x: newX, y: newY };
        })
      );
    }, 16);
    return () => clearInterval(interval);
  }, []);

  const handlePayment = async () => {
    if (!selectedProduct) return alert("Selecione um produto antes de pagar!");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/payments/pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: selectedProduct.price,
          description: selectedProduct.name,
          email: "cliente@email.com",
        }),
      });
      const data: PaymentResponse = await res.json();
      setPayment(data);
      setStatus({ paymentId: data.id, status: data.status }); // já inicializa o status
    } catch (err) {
      console.error(err);
      alert("Erro ao gerar PIX");
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async (paymentId: string) => {
    if (!paymentId) return alert("ID do pagamento é obrigatório!");
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/payment/pix/${paymentId}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const data: PaymentStatusResponse = await res.json();
      setStatus(data);
    } catch (err) {
      console.error(err);
      alert("Erro ao consultar status do pagamento");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-start py-12 bg-black text-white">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{ width: star.size, height: star.size, top: `${star.y}%`, left: `${star.x}%`, opacity: 0.8 }}
        />
      ))}

      <div className="relative z-10 w-full max-w-6xl text-center px-6">
        <h1 className="text-4xl font-bold mb-12 drop-shadow-lg">Escolha seu curso</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className={`bg-gray-900 rounded-lg shadow-md cursor-pointer overflow-hidden border-2 transition transform hover:scale-105 ${
                selectedProduct?.id === product.id ? "border-blue-400" : "border-transparent hover:border-blue-600"
              }`}
            >
              <img src={product.image} alt={product.name} className="w-full h-40 object-cover" />
              <div className="p-4">
                <h2 className="text-xl font-semibold mb-1">{product.name}</h2>
                <p className="text-gray-300 mb-2">{product.description}</p>
                <p className="font-bold text-lg">{product.price} R$</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center">
          <button
            onClick={handlePayment}
            disabled={!selectedProduct || loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 mb-8"
          >
            {loading ? "Processando..." : "Pagar"}
          </button>

          {payment && (
            <button
              onClick={() => checkPaymentStatus(payment.id)}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition disabled:opacity-50 mb-8"
            >
              {loading ? "Consultando..." : "Atualizar Status"}
            </button>
          )}
        </div>

        {status && (
          <div className="bg-gray-900 bg-opacity-80 p-6 rounded-lg shadow-lg max-w-lg mx-auto">
            <h2 className="text-2xl font-semibold mb-4">Status do Pagamento</h2>
            <p className="mb-2">
              <strong>ID:</strong> {status.paymentId}
            </p>
            <p className="mb-2">
              <strong>Status:</strong> {status.status}
            </p>
          </div>
        )}

        {payment && (
          <div className="bg-gray-900 bg-opacity-80 p-6 rounded-lg shadow-lg max-w-lg mx-auto mt-4">
            <h2 className="text-2xl font-semibold mb-4">PIX Gerado!</h2>
            <p className="mb-2"><strong>ID:</strong> {payment.id}</p>
            <p className="mb-2"><strong>Amount:</strong> {payment.amount} R$</p>
            <p className="mb-2"><strong>Description:</strong> {payment.description}</p>
            <p className="mb-2"><strong>Email:</strong> {payment.email}</p>
            <p className="mb-2"><strong>Status:</strong> {payment.status}</p>
            <p className="mb-2 break-all"><strong>Pix Code:</strong> {payment.pixCode}</p>
            {payment.qrCodeBase64 && (
              <img src={`data:image/png;base64,${payment.qrCodeBase64}`} alt="QR Code PIX" className="mx-auto w-48 h-48" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
