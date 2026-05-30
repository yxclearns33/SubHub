import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowDownToLine, ArrowUpFromLine, DollarSign } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { toast } from "sonner";

interface Transaction {
  id: string;
  type: "deposit" | "withdrawal" | "earning" | "subscription";
  amount: number;
  description: string;
  date: string;
  status: "completed" | "pending";
}

const mockTransactions: Transaction[] = [
  { id: "1", type: "earning", amount: 25, description: "Referral earnings from 5 signups", date: "2026-05-01", status: "completed" },
  { id: "2", type: "subscription", amount: -20, description: "5 Wings Monthly subscription", date: "2026-04-28", status: "completed" },
  { id: "3", type: "deposit", amount: 50, description: "Wallet top-up", date: "2026-04-25", status: "completed" },
  { id: "4", type: "withdrawal", amount: -30, description: "Bank withdrawal", date: "2026-04-20", status: "completed" },
];

export function WalletPage() {
  const [balance, setBalance] = useState(45);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [isDepositing, setIsDepositing] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [amount, setAmount] = useState("");

  const handleDeposit = () => {
    const depositAmount = parseFloat(amount);
    setBalance(balance + depositAmount);
    const newTx: Transaction = {
      id: Date.now().toString(),
      type: "deposit",
      amount: depositAmount,
      description: "Wallet top-up",
      date: new Date().toISOString().split('T')[0],
      status: "completed",
    };
    setTransactions([newTx, ...transactions]);
    setIsDepositing(false);
    setAmount("");
    toast.success(`£${depositAmount} added to wallet`);
  };

  const handleWithdraw = () => {
    const withdrawAmount = parseFloat(amount);
    if (withdrawAmount > balance) {
      toast.error("Insufficient balance");
      return;
    }
    setBalance(balance - withdrawAmount);
    const newTx: Transaction = {
      id: Date.now().toString(),
      type: "withdrawal",
      amount: -withdrawAmount,
      description: "Bank withdrawal",
      date: new Date().toISOString().split('T')[0],
      status: "pending",
    };
    setTransactions([newTx, ...transactions]);
    setIsWithdrawing(false);
    setAmount("");
    toast.success(`£${withdrawAmount} withdrawal initiated`);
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
          <h1 className="text-xl">Wallet</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Balance Card */}
        <Card className="p-6 mb-6 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign size={24} />
            <p className="text-blue-100">Available Balance</p>
          </div>
          <p className="text-5xl mb-6">£{balance.toFixed(2)}</p>
          <div className="flex gap-3">
            <Dialog open={isDepositing} onOpenChange={setIsDepositing}>
              <DialogTrigger asChild>
                <Button className="flex-1 bg-white text-blue-600 hover:bg-blue-50 gap-2">
                  <ArrowDownToLine size={18} />
                  Add Funds
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Funds</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="deposit-amount">Amount (£)</Label>
                    <Input
                      id="deposit-amount"
                      type="number"
                      placeholder="50.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setAmount("25")}>£25</Button>
                    <Button variant="outline" size="sm" onClick={() => setAmount("50")}>£50</Button>
                    <Button variant="outline" size="sm" onClick={() => setAmount("100")}>£100</Button>
                  </div>
                  <Button onClick={handleDeposit} className="w-full" disabled={!amount || parseFloat(amount) <= 0}>
                    Add £{amount || "0"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isWithdrawing} onOpenChange={setIsWithdrawing}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1 border-white text-white hover:bg-white/10 gap-2">
                  <ArrowUpFromLine size={18} />
                  Withdraw
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Withdraw Funds</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="withdraw-amount">Amount (£)</Label>
                    <Input
                      id="withdraw-amount"
                      type="number"
                      placeholder="30.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                    <p className="text-sm text-gray-600 mt-1">Available: £{balance.toFixed(2)}</p>
                  </div>
                  <p className="text-sm text-gray-600">Funds will be transferred to your linked bank account within 2-3 business days.</p>
                  <Button onClick={handleWithdraw} className="w-full" disabled={!amount || parseFloat(amount) <= 0}>
                    Withdraw £{amount || "0"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        {/* Transactions */}
        <h2 className="text-xl mb-4">Recent Transactions</h2>
        <div className="space-y-3">
          {transactions.map((tx) => (
            <Card key={tx.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === "earning" ? "bg-green-100" :
                    tx.type === "deposit" ? "bg-blue-100" :
                    tx.type === "withdrawal" ? "bg-purple-100" :
                    "bg-gray-100"
                  }`}>
                    {tx.type === "earning" && <DollarSign className="text-green-600" size={20} />}
                    {tx.type === "deposit" && <ArrowDownToLine className="text-blue-600" size={20} />}
                    {tx.type === "withdrawal" && <ArrowUpFromLine className="text-purple-600" size={20} />}
                    {tx.type === "subscription" && <DollarSign className="text-gray-600" size={20} />}
                  </div>
                  <div>
                    <p className="font-semibold">{tx.description}</p>
                    <p className="text-sm text-gray-600">{new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-semibold ${tx.amount > 0 ? "text-green-600" : "text-gray-900"}`}>
                    {tx.amount > 0 ? "+" : ""}£{Math.abs(tx.amount).toFixed(2)}
                  </p>
                  <span className={`text-xs ${tx.status === "completed" ? "text-green-600" : "text-yellow-600"}`}>
                    {tx.status}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
