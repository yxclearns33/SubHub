import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, CreditCard, Plus, Trash2 } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { toast } from "sonner";

interface PaymentMethod {
  id: string;
  type: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
}

const mockPaymentMethods: PaymentMethod[] = [
  { id: "1", type: "Visa", last4: "4242", expiry: "12/25", isDefault: true },
  { id: "2", type: "Mastercard", last4: "8888", expiry: "09/26", isDefault: false },
];

export function PaymentMethodsPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");

  const handleAddCard = () => {
    const newMethod: PaymentMethod = {
      id: Date.now().toString(),
      type: "Visa",
      last4: cardNumber.slice(-4),
      expiry: expiry,
      isDefault: methods.length === 0,
    };
    setMethods([...methods, newMethod]);
    setIsAddingCard(false);
    setCardNumber("");
    setExpiry("");
    setCvv("");
    setName("");
    toast.success("Card added successfully");
  };

  const handleRemoveCard = (id: string) => {
    setMethods(methods.filter(m => m.id !== id));
    toast.success("Card removed");
  };

  const handleSetDefault = (id: string) => {
    setMethods(methods.map(m => ({ ...m, isDefault: m.id === id })));
    toast.success("Default card updated");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link to="/profile">
            <Button variant="ghost" size="icon">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <h1 className="text-xl">Payment Methods</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">Manage your payment methods</p>
          <Dialog open={isAddingCard} onOpenChange={setIsAddingCard}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus size={18} />
                Add Card
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Payment Method</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="card-number">Card Number</Label>
                  <Input
                    id="card-number"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    maxLength={19}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      maxLength={3}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="name">Name on Card</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddCard} className="w-full" disabled={!cardNumber || !expiry || !cvv || !name}>
                  Add Card
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {methods.map((method) => (
            <Card key={method.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <CreditCard className="text-white" size={24} />
                  </div>
                  <div>
                    <p className="font-semibold">{method.type} •••• {method.last4}</p>
                    <p className="text-sm text-gray-600">Expires {method.expiry}</p>
                    {method.isDefault && (
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Default</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!method.isDefault && (
                    <Button variant="outline" size="sm" onClick={() => handleSetDefault(method.id)}>
                      Set Default
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveCard(method.id)}>
                    <Trash2 size={18} className="text-red-500" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {methods.length === 0 && (
            <Card className="p-12 text-center">
              <CreditCard className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-gray-600 mb-4">No payment methods added</p>
              <Button onClick={() => setIsAddingCard(true)} className="gap-2">
                <Plus size={18} />
                Add Your First Card
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
