import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Login() {
  const [, setLocation] = useLocation();
  const [showInterestForm, setShowInterestForm] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  
  const [interestData, setInterestData] = useState({
    name: "",
    email: "",
    phone: "",
    barbershopName: "",
    message: "",
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      toast.success("Login realizado com sucesso!");
      window.location.href = "/";
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao fazer login");
    },
  });

  const createLeadMutation = trpc.leads.create.useMutation({
    onSuccess: () => {
      toast.success("Interesse registrado! Entraremos em contato em breve.");
      setShowInterestForm(false);
      setInterestData({
        name: "",
        email: "",
        phone: "",
        barbershopName: "",
        message: "",
      });
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao registrar interesse");
    },
  });

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({
      email: formData.email,
      password: formData.password,
    });
  };

  const handleInterestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLeadMutation.mutate(interestData);
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="glass-effect neo-shadow max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-6">
              <img src="/logo-spazio.png" alt="Barbearia Spazio di Vito" className="h-32 md:h-40 w-auto action-glow" />
            </div>
            <CardTitle className="text-3xl mb-2">
              Entrar
            </CardTitle>
            <CardDescription className="text-base">
              Dashboard de Gestão de Campanha de Indicação
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="glass-effect"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength={6}
                  className="glass-effect"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                size="lg"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Aguarde..." : "Entrar"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowInterestForm(true)}
                className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                Tenho interesse em adquirir este sistema
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal de Interesse Comercial */}
      <Dialog open={showInterestForm} onOpenChange={setShowInterestForm}>
        <DialogContent className="glass-effect max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">Tenho Interesse</DialogTitle>
            <DialogDescription>
              Preencha o formulário abaixo e entraremos em contato para apresentar o sistema e valores.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleInterestSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="lead-name">Nome Completo *</Label>
              <Input
                id="lead-name"
                type="text"
                placeholder="Seu nome"
                value={interestData.name}
                onChange={(e) => setInterestData({ ...interestData, name: e.target.value })}
                required
                className="glass-effect"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-email">Email *</Label>
              <Input
                id="lead-email"
                type="email"
                placeholder="seu@email.com"
                value={interestData.email}
                onChange={(e) => setInterestData({ ...interestData, email: e.target.value })}
                required
                className="glass-effect"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-phone">Telefone/WhatsApp *</Label>
              <Input
                id="lead-phone"
                type="tel"
                placeholder="(00) 00000-0000"
                value={interestData.phone}
                onChange={(e) => setInterestData({ ...interestData, phone: e.target.value })}
                required
                minLength={10}
                className="glass-effect"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-barbershop">Nome da Barbearia *</Label>
              <Input
                id="lead-barbershop"
                type="text"
                placeholder="Nome do seu estabelecimento"
                value={interestData.barbershopName}
                onChange={(e) => setInterestData({ ...interestData, barbershopName: e.target.value })}
                required
                className="glass-effect"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-message">Mensagem (opcional)</Label>
              <Textarea
                id="lead-message"
                placeholder="Conte-nos mais sobre seu interesse..."
                value={interestData.message}
                onChange={(e) => setInterestData({ ...interestData, message: e.target.value })}
                rows={3}
                className="glass-effect resize-none"
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowInterestForm(false)}
                className="flex-1"
                disabled={createLeadMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary hover:bg-primary/90"
                disabled={createLeadMutation.isPending}
              >
                {createLeadMutation.isPending ? "Enviando..." : "Enviar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
