import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Award, LogOut, TrendingUp, UserPlus, Users, Trash2, Calendar, MessageCircle, Check, Settings, Edit, Upload, FileSpreadsheet } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ClientCombobox } from "@/components/ClientCombobox";
import { ReferralCombobox } from "@/components/ReferralCombobox";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [newClientOpen, setNewClientOpen] = useState(false);
  const [newReferralOpen, setNewReferralOpen] = useState(false);
  const [clubConversionOpen, setClubConversionOpen] = useState(false);
  const [pointsConsultOpen, setPointsConsultOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedReferrerId, setSelectedReferrerId] = useState<string>("");
  const [selectedConversionReferralId, setSelectedConversionReferralId] = useState<string>("");
  const [allReferralsOpen, setAllReferralsOpen] = useState(false);
  const [conversionsListOpen, setConversionsListOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState<string>("all"); // all, today, 7days, 30days, custom
  const [customDateRange, setCustomDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [contactNotesOpen, setContactNotesOpen] = useState(false);
  const [selectedReferralForContact, setSelectedReferralForContact] = useState<number | null>(null);
  const [contactNotes, setContactNotes] = useState("");
  const [barberFilter, setBarberFilter] = useState<string>("all"); // all, Hierro, Cauê, Ariel, Leandro
  const [manageClientsOpen, setManageClientsOpen] = useState(false);
  const [clientDateFilter, setClientDateFilter] = useState<string>("all");
  const [clientCustomDateRange, setClientCustomDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });
  const [clientCalendarOpen, setClientCalendarOpen] = useState(false);
  const [editClientOpen, setEditClientOpen] = useState(false);
  const [selectedClientForEdit, setSelectedClientForEdit] = useState<any>(null);
  const [leadsOpen, setLeadsOpen] = useState(false);
  const [importExcelOpen, setImportExcelOpen] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [selectedImportReferrerId, setSelectedImportReferrerId] = useState<string>("");

  // Redirecionar para login se não autenticado
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setLocation("/login");
    }
  }, [loading, isAuthenticated, setLocation]);

  // Queries
  const { data: clients = [], refetch: refetchClients } = trpc.clients.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: referrals = [], refetch: refetchReferrals } = trpc.referrals.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: stats } = trpc.dashboard.getStats.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: topReferrers = [] } = trpc.dashboard.getTopReferrers.useQuery({ limit: 3 }, {
    enabled: isAuthenticated,
  });
  const { data: pointsHistory = [], refetch: refetchPointsHistory } = trpc.points.getHistory.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );
  const { data: leads = [], refetch: refetchLeads } = trpc.leads.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin',
  });

  // Mutations
  const createClientMutation = trpc.clients.create.useMutation({
    onSuccess: () => {
      toast.success("Cliente cadastrado com sucesso!");
      refetchClients();
      setNewClientOpen(false);
    },
    onError: (error) => {
      toast.error(`Erro ao cadastrar cliente: ${error.message}`);
    },
  });

  const updateClientMutation = trpc.clients.update.useMutation({
    onSuccess: () => {
      toast.success("Cliente atualizado com sucesso!");
      refetchClients();
      setEditClientOpen(false);
      setSelectedClientForEdit(null);
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar cliente: ${error.message}`);
    },
  });

  const createReferralMutation = trpc.referrals.create.useMutation({
    onSuccess: () => {
      toast.success("Indicação registrada! +10 pontos adicionados ao indicador.", {
        className: "bg-success text-success-foreground",
      });
      refetchClients();
      refetchReferrals();
      setNewReferralOpen(false);
    },
    onError: (error) => {
      toast.error(`Erro ao registrar indicação: ${error.message}`);
    },
  });

  const convertToClubMutation = trpc.referrals.convertToClub.useMutation({
    onSuccess: () => {
      toast.success("Adesão ao Clube registrada! +10 pontos extras adicionados.", {
        className: "bg-success text-success-foreground",
      });
      refetchClients();
      refetchReferrals();
      setClubConversionOpen(false);
    },
    onError: (error) => {
      toast.error(`Erro ao registrar adesão: ${error.message}`);
    },
  });

  const markAsVisitedMutation = trpc.referrals.markAsVisited.useMutation({
    onSuccess: () => {
      toast.success("Indicado marcado como visitou! +10 pontos adicionados.", {
        className: "bg-success text-success-foreground",
      });
      refetchClients();
      refetchReferrals();
    },
    onError: (error) => {
      toast.error(`Erro ao marcar como visitou: ${error.message}`);
    },
  });

  const markAsContactedMutation = trpc.referrals.markAsContacted.useMutation({
    onSuccess: () => {
      toast.success("Indicado marcado como contatado!");
      refetchReferrals();
      setContactNotesOpen(false);
      setContactNotes("");
      setSelectedReferralForContact(null);
    },
    onError: (error) => {
      toast.error(`Erro ao marcar como contatado: ${error.message}`);
    },
  });

  const removePointsMutation = trpc.points.remove.useMutation({
    onSuccess: () => {
      toast.success("Pontos removidos com sucesso!");
      refetchClients();
      refetchReferrals(); // Atualizar lista de indicações após exclusão
      if (selectedClientId) {
        refetchPointsHistory();
      }
    },
    onError: (error) => {
      toast.error(`Erro ao remover pontos: ${error.message}`);
    },
  });

  const updateLeadStatusMutation = trpc.leads.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status atualizado com sucesso!");
      refetchLeads();
    },
  });

  const importBulkMutation = trpc.referrals.importBulk.useMutation({
    onSuccess: (data) => {
      if (data.errors.length > 0) {
        toast.warning(`Importação concluída com ${data.success} sucesso(s) e ${data.errors.length} erro(s)`);
        console.error("Erros:", data.errors);
      } else {
        toast.success(`${data.success} indicações importadas com sucesso!`);
      }
      refetchReferrals();
      refetchClients();
      setImportExcelOpen(false);
      setExcelFile(null);
      setPreviewData([]);
      setSelectedImportReferrerId("");
    },
    onError: (error) => {
      toast.error(`Erro ao importar: ${error.message}`);
    },
  });

  const handleCreateClient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const barberValue = formData.get("barber") as string;
    createClientMutation.mutate({
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      barber: barberValue ? (barberValue as "Hierro" | "Cau\u00ea" | "Ariel" | "Leandro") : undefined,
    });
  };

  const handleCreateReferral = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const referrerId = parseInt(formData.get("referrerId") as string);
    createReferralMutation.mutate({
      referrerId,
      referredName: formData.get("referredName") as string,
      referredEmail: formData.get("referredEmail") as string,
      referredPhone: formData.get("referredPhone") as string,
    });
  };

  const handleConvertToClub = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const referralId = parseInt(formData.get("referralId") as string);
    convertToClubMutation.mutate({ referralId });
  };

  // Função para validar telefone brasileiro
  const validateBrazilianPhone = (phone: string): boolean => {
    if (!phone) return false;
    // Remove todos os caracteres não numéricos
    const cleaned = phone.replace(/\D/g, '');
    // Telefone brasileiro deve ter 10 ou 11 dígitos (DDD + número)
    if (cleaned.length !== 10 && cleaned.length !== 11) return false;
    // DDD deve estar entre 11 e 99
    const ddd = parseInt(cleaned.substring(0, 2));
    if (ddd < 11 || ddd > 99) return false;
    return true;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setExcelFile(file);

    // Processar Excel
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = event.target?.result;
        const workbook = (await import('xlsx')).read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = (await import('xlsx')).utils.sheet_to_json(worksheet);

        // Validar e formatar dados
        const formattedData = jsonData.map((row: any, index: number) => {
          const phone = row['Telefone'] || row['telefone'] || row['TELEFONE'] || '';
          return {
            referredName: row['Nome'] || row['nome'] || row['NOME'] || '',
            referredPhone: phone,
            referredEmail: row['Email'] || row['email'] || row['EMAIL'] || '',
            rowNumber: index + 2, // +2 porque Excel começa em 1 e tem header
            isPhoneValid: validateBrazilianPhone(phone),
          };
        });

        setPreviewData(formattedData);
        const invalidPhones = formattedData.filter(d => d.referredPhone && !d.isPhoneValid).length;
        if (invalidPhones > 0) {
          toast.warning(`${formattedData.length} registros encontrados. ${invalidPhones} telefone(s) com formato inválido.`);
        } else {
          toast.success(`${formattedData.length} registros encontrados na planilha`);
        }
      } catch (error) {
        toast.error('Erro ao processar arquivo Excel');
        console.error(error);
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadExcelTemplate = () => {
    // Importar biblioteca xlsx dinamicamente
    import('xlsx').then((XLSX) => {
      // Criar dados do template
      const templateData = [
        { Nome: 'João Silva', Telefone: '(11) 98765-4321', Email: 'joao@example.com' },
        { Nome: 'Maria Santos', Telefone: '(21) 91234-5678', Email: '' },
        { Nome: 'Pedro Oliveira', Telefone: '(11) 99999-8888', Email: 'pedro@example.com' },
      ];

      // Criar worksheet
      const ws = XLSX.utils.json_to_sheet(templateData);

      // Definir largura das colunas
      ws['!cols'] = [
        { wch: 25 }, // Nome
        { wch: 20 }, // Telefone
        { wch: 30 }, // Email
      ];

      // Criar workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Indicações');

      // Adicionar sheet de instruções
      const instructionsData = [
        { '': 'INSTRUÇÕES PARA PREENCHIMENTO' },
        { '': '' },
        { '': '1. Preencha a coluna Nome com o nome completo do indicado' },
        { '': '2. Preencha a coluna Telefone no formato (DDD) 99999-9999' },
        { '': '3. A coluna Email é opcional' },
        { '': '4. Remova as linhas de exemplo antes de importar' },
        { '': '5. Mantenha os nomes das colunas (Nome, Telefone, Email)' },
        { '': '' },
        { '': 'Após preencher, salve o arquivo e faça o upload no sistema.' },
      ];
      const wsInstructions = XLSX.utils.json_to_sheet(instructionsData, { skipHeader: true });
      wsInstructions['!cols'] = [{ wch: 60 }];
      XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instruções');

      // Download do arquivo
      XLSX.writeFile(wb, 'modelo_importacao_indicacoes.xlsx');
      toast.success('Modelo Excel baixado com sucesso!');
    });
  };

  const handleImportConfirm = () => {
    if (!selectedImportReferrerId) {
      toast.error('Selecione o cliente indicador');
      return;
    }

    if (previewData.length === 0) {
      toast.error('Nenhum dado para importar');
      return;
    }

    // Validar dados
    const validData = previewData.filter(item => item.referredName && item.referredPhone);
    
    if (validData.length === 0) {
      toast.error('Nenhum registro válido encontrado (Nome e Telefone são obrigatórios)');
      return;
    }

    if (validData.length < previewData.length) {
      toast.warning(`${previewData.length - validData.length} registros inválidos serão ignorados`);
    }

    importBulkMutation.mutate({
      referrerId: parseInt(selectedImportReferrerId),
      referrals: validData,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  // Redirecionamento agora é feito no useEffect

  // Função de filtro por data
  const filterByDate = (date: Date) => {
    const now = new Date();
    const itemDate = new Date(date);
    
    switch (dateFilter) {
      case 'today':
        return itemDate.toDateString() === now.toDateString();
      case '7days':
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return itemDate >= sevenDaysAgo;
      case '30days':
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return itemDate >= thirtyDaysAgo;
      case 'custom':
        if (customDateRange.from && customDateRange.to) {
          const from = new Date(customDateRange.from);
          from.setHours(0, 0, 0, 0);
          const to = new Date(customDateRange.to);
          to.setHours(23, 59, 59, 999);
          return itemDate >= from && itemDate <= to;
        }
        return true;
      case 'all':
      default:
        return true;
    }
  };

  // Função de filtro por data para clientes
  const filterClientByDate = (date: Date) => {
    const now = new Date();
    const itemDate = new Date(date);
    
    switch (clientDateFilter) {
      case 'today':
        return itemDate.toDateString() === now.toDateString();
      case '7days':
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return itemDate >= sevenDaysAgo;
      case '30days':
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return itemDate >= thirtyDaysAgo;
      case 'custom':
        if (clientCustomDateRange.from && clientCustomDateRange.to) {
          const from = new Date(clientCustomDateRange.from);
          from.setHours(0, 0, 0, 0);
          const to = new Date(clientCustomDateRange.to);
          to.setHours(23, 59, 59, 999);
          return itemDate >= from && itemDate <= to;
        }
        return true;
      case 'all':
      default:
        return true;
    }
  };

  // Aplicar filtro de data e barbeiro
  const filteredReferrals = referrals.filter(r => {
    // Filtro de data
    if (!filterByDate(r.createdAt)) return false;
    
    // Filtro de barbeiro
    if (barberFilter !== 'all') {
      const referrer = clients.find(c => c.id === r.referrerId);
      if (!referrer || referrer.barber !== barberFilter) return false;
    }
    
    return true;
  });
  const pendingReferrals = filteredReferrals.filter(r => r.status === 'pending');
  const allReferrals = filteredReferrals; // Todas as indicações filtradas
  const convertedReferrals = filteredReferrals.filter(r => r.status === 'converted'); // Conversões em clube filtradas
  const visitedReferrals = filteredReferrals.filter(r => r.convertedToVisit); // Conversões em visita filtradas
  
  // Calcular stats filtradas
  const filteredStats = {
    totalReferrals: filteredReferrals.length,
    convertedReferrals: convertedReferrals.length,
    visitedReferrals: visitedReferrals.length,
    conversionRate: filteredReferrals.length > 0 
      ? Math.round(((convertedReferrals.length + visitedReferrals.length) / filteredReferrals.length) * 100 * 10) / 10
      : 0
  };

  // Filtrar clientes por barbeiro para o ranking
  const filteredClients = barberFilter === 'all' 
    ? clients 
    : clients.filter(c => c.barber === barberFilter);

  // Filtrar clientes por data para o modal de gestão
  const filteredClientsForManagement = clients.filter(c => filterClientByDate(c.createdAt));

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="container mb-8">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-6">
            {/* Logo com efeito luminoso pulsante */}
            <div className="flex flex-col items-center gap-2">
              <img 
                src="/logo-spazio.png" 
                alt="Barbearia Spazio di Vito" 
                className="h-40 md:h-48 lg:h-56 w-auto action-glow"
              />
              <p className="text-xs text-white/80 font-semibold tracking-wider uppercase">
                Sistema de Indicações
              </p>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2 text-center md:text-left">
                Central de Comando
              </h1>
              <p className="text-muted-foreground text-center md:text-left">
                Gestão de Campanha de Indicação
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => logout()} className="gap-2">
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>
      </div>

      {/* Filtro de Data */}
      <div className="container mb-6">
        <Card className="glass-effect neo-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="flex items-center gap-4">
                <Calendar className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Filtrar por período:</span>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os períodos</SelectItem>
                    <SelectItem value="today">Hoje</SelectItem>
                    <SelectItem value="7days">Últimos 7 dias</SelectItem>
                    <SelectItem value="30days">Últimos 30 dias</SelectItem>
                    <SelectItem value="custom">Período personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-4">
                <Users className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Filtrar por barbeiro:</span>
                <Select value={barberFilter} onValueChange={setBarberFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os barbeiros</SelectItem>
                    <SelectItem value="Hierro">Hierro</SelectItem>
                    <SelectItem value="Cauê">Cauê</SelectItem>
                    <SelectItem value="Ariel">Ariel</SelectItem>
                    <SelectItem value="Leandro">Leandro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {dateFilter === 'custom' && (
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                        <Calendar className="mr-2 h-4 w-4" />
                        {customDateRange.from && customDateRange.to ? (
                          <>
                            {format(customDateRange.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                            {format(customDateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                          </>
                        ) : (
                          <span>Selecione o período</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="range"
                        selected={{ from: customDateRange.from, to: customDateRange.to }}
                        onSelect={(range) => {
                          setCustomDateRange({ from: range?.from, to: range?.to });
                          if (range?.from && range?.to) {
                            setCalendarOpen(false);
                          }
                        }}
                        locale={ptBR}
                        numberOfMonths={2}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dashboard Stats */}
      <div className="container mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card 
            className="glass-effect neo-shadow geometric-accent cursor-pointer hover:scale-105 transition-transform"
            onClick={() => setAllReferralsOpen(true)}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Indicações
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{filteredStats.totalReferrals}</div>
              <p className="text-xs text-muted-foreground mt-2">Clique para ver detalhes</p>
            </CardContent>
          </Card>

          <Card className="glass-effect neo-shadow geometric-accent cursor-pointer" onClick={() => setConversionsListOpen(true)}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Conversões em Clube
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">{filteredStats.convertedReferrals}</div>
              <p className="text-xs text-muted-foreground mt-2">Membros do clube (+20 pts)</p>
            </CardContent>
          </Card>

          <Card className="glass-effect neo-shadow geometric-accent">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Conversões em Visita
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{filteredStats.visitedReferrals}</div>
              <p className="text-xs text-muted-foreground mt-2">Visitaram a barbearia (+10 pts)</p>
            </CardContent>
          </Card>

          <Card className="glass-effect neo-shadow geometric-accent">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Taxa de Conversão
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{filteredStats.conversionRate}%</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Control Panel */}
      <div className="container mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Coluna Esquerda - Cadastros (Verde) */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <div className="w-1 h-8 bg-success rounded"></div>
              Cadastros
            </h2>

            <Dialog open={newClientOpen} onOpenChange={setNewClientOpen}>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  className="w-full h-24 text-xl bg-success hover:bg-success/90 text-success-foreground neo-shadow"
                >
                  <UserPlus className="mr-3 h-8 w-8" />
                  Novo Cliente
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-effect">
                <DialogHeader>
                  <DialogTitle>Cadastrar Novo Cliente</DialogTitle>
                  <DialogDescription>
                    Preencha os dados do cliente para cadastrá-lo no sistema
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateClient} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nome Completo *</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div>
                    <Label htmlFor="phone">Telefone *</Label>
                    <Input id="phone" name="phone" type="tel" required />
                  </div>
                  <div>
                    <Label htmlFor="email">Email (opcional)</Label>
                    <Input id="email" name="email" type="email" />
                  </div>
                  <div>
                    <Label htmlFor="barber">Barbeiro Responsável</Label>
                    <Select name="barber">
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o barbeiro" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hierro">Hierro</SelectItem>
                        <SelectItem value="Cauê">Cauê</SelectItem>
                        <SelectItem value="Ariel">Ariel</SelectItem>
                        <SelectItem value="Leandro">Leandro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full" disabled={createClientMutation.isPending}>
                    {createClientMutation.isPending ? "Cadastrando..." : "Cadastrar Cliente"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={newReferralOpen} onOpenChange={setNewReferralOpen}>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  className="w-full h-24 text-xl bg-success hover:bg-success/90 text-success-foreground neo-shadow"
                >
                  <Users className="mr-3 h-8 w-8" />
                  Nova Indicação
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-effect">
                <DialogHeader>
                  <DialogTitle>Registrar Nova Indicação</DialogTitle>
                  <DialogDescription>
                    Vincule um cliente indicador ao amigo indicado (+10 pontos)
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateReferral} className="space-y-4">
                  <div>
                    <Label htmlFor="referrerId">Cliente Indicador *</Label>
                    <ClientCombobox
                      clients={clients}
                      value={selectedReferrerId}
                      onValueChange={setSelectedReferrerId}
                      placeholder="Buscar cliente indicador..."
                      required
                    />
                    <input type="hidden" name="referrerId" value={selectedReferrerId} required />
                  </div>
                  <Separator />
                  <div>
                    <Label htmlFor="referredName">Nome do Amigo Indicado *</Label>
                    <Input id="referredName" name="referredName" required />
                  </div>
                  <div>
                    <Label htmlFor="referredPhone">Telefone do Indicado *</Label>
                    <Input id="referredPhone" name="referredPhone" type="tel" required />
                  </div>
                  <div>
                    <Label htmlFor="referredEmail">Email do Indicado (opcional)</Label>
                    <Input id="referredEmail" name="referredEmail" type="email" />
                  </div>
                  <Button type="submit" className="w-full" disabled={createReferralMutation.isPending}>
                    {createReferralMutation.isPending ? "Registrando..." : "Registrar Indicação (+10 pts)"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Button
              size="lg"
              variant="outline"
              className="w-full h-16 text-lg border-success text-success hover:bg-success/10 neo-shadow"
              onClick={() => setManageClientsOpen(true)}
            >
              <Settings className="mr-3 h-6 w-6" />
              Gerenciar Clientes
            </Button>

            <Dialog open={importExcelOpen} onOpenChange={setImportExcelOpen}>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full h-16 text-lg border-success text-success hover:bg-success/10 neo-shadow"
                >
                  <Upload className="mr-3 h-6 w-6" />
                  Importar Indicações (Excel)
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-effect max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Importar Indicações em Massa</DialogTitle>
                  <DialogDescription>
                    Faça upload de uma planilha Excel (.xlsx) com as indicações
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                  {/* Instruções */}
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <FileSpreadsheet className="h-5 w-5" />
                        Formato da Planilha
                      </h4>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={downloadExcelTemplate}
                        className="text-xs"
                      >
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Baixar Modelo
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      A planilha deve conter as seguintes colunas:
                    </p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                      <li><strong>Nome</strong> (obrigatório)</li>
                      <li><strong>Telefone</strong> (obrigatório) - Formato: (11) 99999-9999</li>
                      <li><strong>Email</strong> (opcional)</li>
                    </ul>
                  </div>

                  {/* Seleção de Cliente Indicador */}
                  <div>
                    <Label htmlFor="importReferrerId">Cliente Indicador *</Label>
                    <ClientCombobox
                      clients={clients}
                      value={selectedImportReferrerId}
                      onValueChange={setSelectedImportReferrerId}
                      placeholder="Selecione o cliente que indicou todos esses contatos..."
                      required
                    />
                  </div>

                  {/* Upload de Arquivo */}
                  <div>
                    <Label htmlFor="excelFile">Arquivo Excel</Label>
                    <Input
                      id="excelFile"
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFileUpload}
                      className="cursor-pointer"
                    />
                  </div>

                  {/* Preview dos Dados */}
                  {previewData.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Preview ({previewData.length} registros)</h4>
                      <div className="border rounded-lg max-h-64 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-muted sticky top-0">
                            <tr>
                              <th className="p-2 text-left">#</th>
                              <th className="p-2 text-left">Nome</th>
                              <th className="p-2 text-left">Telefone</th>
                              <th className="p-2 text-left">Email</th>
                              <th className="p-2 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {previewData.map((item, index) => {
                              const isValid = item.referredName && item.referredPhone && item.isPhoneValid;
                              const hasInvalidPhone = item.referredPhone && !item.isPhoneValid;
                              return (
                                <tr key={index} className={!isValid ? "bg-destructive/10" : ""}>
                                  <td className="p-2">{item.rowNumber}</td>
                                  <td className="p-2">{item.referredName || <span className="text-destructive">Faltando</span>}</td>
                                  <td className="p-2">
                                    {item.referredPhone ? (
                                      <span className={hasInvalidPhone ? "text-destructive font-semibold" : ""}>
                                        {item.referredPhone}
                                        {hasInvalidPhone && <span className="text-xs ml-1">(formato inválido)</span>}
                                      </span>
                                    ) : (
                                      <span className="text-destructive">Faltando</span>
                                    )}
                                  </td>
                                  <td className="p-2 text-muted-foreground">{item.referredEmail || '-'}</td>
                                  <td className="p-2 text-center">
                                    {isValid ? (
                                      <Check className="h-4 w-4 text-success inline" />
                                    ) : (
                                      <span className="text-destructive text-xs">Inválido</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Botões */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setImportExcelOpen(false);
                        setExcelFile(null);
                        setPreviewData([]);
                        setSelectedImportReferrerId("");
                      }}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleImportConfirm}
                      disabled={!selectedImportReferrerId || previewData.length === 0 || importBulkMutation.isPending}
                      className="flex-1"
                    >
                      {importBulkMutation.isPending ? "Importando..." : `Importar ${previewData.filter(i => i.referredName && i.referredPhone).length} Indicações`}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Coluna Direita - Ações (Azul/Laranja) */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <div className="w-1 h-8 bg-primary rounded"></div>
              Ações
            </h2>

            <Dialog open={clubConversionOpen} onOpenChange={setClubConversionOpen}>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  className="w-full h-24 text-xl bg-primary hover:bg-primary/90 text-primary-foreground neo-shadow"
                >
                  <Award className="mr-3 h-8 w-8" />
                  Registrar Adesão ao Clube
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-effect">
                <DialogHeader>
                  <DialogTitle>Registrar Adesão ao Clube</DialogTitle>
                  <DialogDescription>
                    Selecione a indicação que fechou compra (+10 pontos extras)
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleConvertToClub} className="space-y-4">
                  <div>
                    <Label htmlFor="referralId">Indicação Pendente *</Label>
                    <ReferralCombobox
                      referrals={pendingReferrals}
                      clients={clients}
                      value={selectedConversionReferralId}
                      onValueChange={setSelectedConversionReferralId}
                      placeholder="Buscar indicação pendente..."
                      required
                    />
                    <input type="hidden" name="referralId" value={selectedConversionReferralId} required />
                  </div>
                  <Button type="submit" className="w-full" disabled={convertToClubMutation.isPending}>
                    {convertToClubMutation.isPending ? "Registrando..." : "Confirmar Adesão (+10 pts extras)"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={pointsConsultOpen} onOpenChange={setPointsConsultOpen}>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full h-24 text-xl border-accent text-accent hover:bg-accent/10 neo-shadow"
                >
                  <TrendingUp className="mr-3 h-8 w-8" />
                  Consultar Pontos
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-effect max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Consultar Pontos e Extrato</DialogTitle>
                  <DialogDescription>
                    Selecione um cliente para ver o saldo e histórico detalhado
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="clientSelect">Cliente</Label>
                    <Select onValueChange={(value) => setSelectedClientId(parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id.toString()}>
                            {client.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedClientId && (
                    <>
                      <Card className="bg-success/20 border-success">
                        <CardHeader>
                          <CardTitle className="text-success">Saldo Total de Pontos</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-4xl font-bold text-success">
                            {clients.find(c => c.id === selectedClientId)?.totalPoints || 0} pts
                          </div>
                        </CardContent>
                      </Card>

                      {/* Botão WhatsApp */}
                      <Button
                        onClick={() => {
                          const client = clients.find(c => c.id === selectedClientId);
                          if (client) {
                            // Encontrar posição no ranking
                            const sortedClients = [...clients].sort((a, b) => b.totalPoints - a.totalPoints);
                            const position = sortedClients.findIndex(c => c.id === client.id) + 1;
                            
                            // Gerar mensagem automática
                            const message = `Olá ${client.name}! \ud83c\udf89\n\nVocê possui atualmente *${client.totalPoints} pontos* no nosso programa de indicações!\n\nSua posição no ranking: *${position}º lugar*\n\nContinue indicando amigos e acumulando mais pontos! \ud83d\ude80\n\n_Barbearia Spazio di Vito_`;
                            
                            // Abrir WhatsApp Web
                            const phone = client.phone?.replace(/\D/g, ''); // Remover caracteres não numéricos
                            const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
                            window.open(whatsappUrl, '_blank');
                          }
                        }}
                        className="w-full bg-[#25D366] hover:bg-[#20BA5A] text-white"
                        size="lg"
                      >
                        <MessageCircle className="mr-2 h-5 w-5" />
                        Enviar Pontos via WhatsApp
                      </Button>

                      <div>
                        <h3 className="font-semibold mb-2">Histórico de Pontuação</h3>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {pointsHistory.length === 0 ? (
                            <p className="text-muted-foreground text-sm">Nenhum histórico encontrado</p>
                          ) : (
                            pointsHistory.map((history) => (
                              <Card key={history.id} className="bg-card/50">
                                <CardContent className="p-3">
                                  <div className="flex justify-between items-start gap-2">
                                    <div className="flex-1">
                                      <p className="text-sm">{history.description}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {new Date(history.createdAt).toLocaleString('pt-BR')}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="text-success font-bold">+{history.points} pts</div>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                        onClick={() => {
                                          if (confirm(`Tem certeza que deseja remover esta entrada de pontos?\n\n${history.description}\n+${history.points} pts`)) {
                                            removePointsMutation.mutate({ pointsHistoryId: history.id });
                                          }
                                        }}
                                        disabled={removePointsMutation.isPending}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </DialogContent>
            </Dialog>

            {/* Botão de Leads Comerciais (apenas para admins) */}
            {user?.role === 'admin' && (
              <Dialog open={leadsOpen} onOpenChange={setLeadsOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-24 text-xl border-yellow-500 text-yellow-500 hover:bg-yellow-500/10 neo-shadow"
                  >
                    <Users className="mr-3 h-8 w-8" />
                    Leads Comerciais ({leads.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Leads Comerciais</DialogTitle>
                    <DialogDescription>
                      Interessados em adquirir o sistema de indicações
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {leads.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        Nenhum lead registrado ainda.
                      </p>
                    ) : (
                      leads.map((lead) => (
                        <Card key={lead.id} className="glass-effect">
                          <CardContent className="pt-6">
                            <div className="flex justify-between items-start gap-4">
                              <div className="flex-1 space-y-2">
                                <div>
                                  <span className="font-semibold">Nome:</span> {lead.name}
                                </div>
                                <div>
                                  <span className="font-semibold">Email:</span> {lead.email}
                                </div>
                                <div>
                                  <span className="font-semibold">Telefone:</span> {lead.phone}
                                </div>
                                <div>
                                  <span className="font-semibold">Barbearia:</span> {lead.barbershopName}
                                </div>
                                {lead.message && (
                                  <div>
                                    <span className="font-semibold">Mensagem:</span>
                                    <p className="text-sm text-muted-foreground mt-1">{lead.message}</p>
                                  </div>
                                )}
                                <div className="text-xs text-muted-foreground">
                                  Recebido em: {new Date(lead.createdAt).toLocaleString('pt-BR')}
                                </div>
                              </div>
                              <div className="flex flex-col gap-2">
                                <Select
                                  value={lead.status}
                                  onValueChange={(value) => {
                                    updateLeadStatusMutation.mutate({
                                      leadId: lead.id,
                                      status: value as 'pending' | 'contacted' | 'converted' | 'rejected',
                                    });
                                  }}
                                >
                                  <SelectTrigger className="w-40">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pendente</SelectItem>
                                    <SelectItem value="contacted">Contatado</SelectItem>
                                    <SelectItem value="converted">Convertido</SelectItem>
                                    <SelectItem value="rejected">Rejeitado</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="w-40"
                                  onClick={() => {
                                    const message = `Olá ${lead.name}! Recebi seu interesse no Sistema de Gestão de Indicações para a ${lead.barbershopName}. Vamos conversar sobre como podemos ajudar sua barbearia?`;
                                    const whatsappUrl = `https://wa.me/${lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
                                    window.open(whatsappUrl, '_blank');
                                  }}
                                >
                                  <MessageCircle className="h-4 w-4 mr-2" />
                                  WhatsApp
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </div>

      {/* Ranking Top 3 */}
      <div className="container">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Award className="h-6 w-6 text-primary" />
          Ranking de Indicadores - Top 3
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredClients.sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 3).map((client, index) => (
            <Card
              key={client.id}
              className={`glass-effect neo-shadow ${
                index === 0 ? 'border-primary border-2' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    {index === 0 && '🥇 '}
                    {index === 1 && '🥈 '}
                    {index === 2 && '🥉 '}
                    {client.name}
                  </CardTitle>
                  <div className="text-2xl font-bold text-primary">
                    #{index + 1}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-success mb-1">
                  {client.totalPoints} pts
                </div>
                <p className="text-sm text-muted-foreground mb-3">{client.email}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    const clientReferrals = referrals.filter(r => r.referrerId === client.id && r.status === 'pending' && !r.contactedAt);
                    if (clientReferrals.length === 0) {
                      toast.error('Este cliente não possui indicados pendentes de contato');
                      return;
                    }
                    // Gerar lista formatada para copiar
                    let listText = `📋 LISTA DE INDICADOS - ${client.name}\n`;
                    listText += `Total: ${clientReferrals.length} contatos\n`;
                    listText += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
                    
                    clientReferrals.forEach((ref, index) => {
                      const phone = ref.referredPhone.replace(/\D/g, '');
                      listText += `${index + 1}. ${ref.referredName}\n`;
                      listText += `   📱 ${ref.referredPhone}\n`;
                      listText += `   💬 Olá ${ref.referredName}! Tudo bem? Meu nome é Victor, da Barbearia Spazio di Vito. O ${client.name} indicou você para conhecer nossa barbearia! Gostaríamos de convidá-lo para viver a experiência Spazio. Quando podemos agendar um horário para você? 💈✂️\n`;
                      listText += `   🔗 https://wa.me/55${phone}\n\n`;
                    });
                    
                    // Copiar para área de transferência
                    navigator.clipboard.writeText(listText).then(() => {
                      toast.success(`Lista com ${clientReferrals.length} contato(s) copiada! Cole no WhatsApp Web.`);
                    }).catch(() => {
                      toast.error('Erro ao copiar. Tente novamente.');
                    });
                  }}
                >
                  <MessageCircle className="h-3 w-3 mr-1" />
                  Copiar Lista ({referrals.filter(r => r.referrerId === client.id && r.status === 'pending' && !r.contactedAt).length})
                </Button>
              </CardContent>
            </Card>
          ))}
          {filteredClients.length === 0 && (
            <Card className="glass-effect neo-shadow col-span-3">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">
                  Nenhum indicador cadastrado ainda. Comece registrando clientes e indicações!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Seção: Lista de Indicados */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-accent">
          <Users className="h-6 w-6" />
          Lista de Indicados
        </h2>
        <p className="text-sm text-muted-foreground">Clientes que foram indicados e aguardam contato</p>
        <div className="grid grid-cols-1 gap-3">
          {referrals.filter(r => r.status === 'pending').length === 0 ? (
            <Card className="glass-effect neo-shadow">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">
                  Nenhum indicado aguardando contato no momento.
                </p>
              </CardContent>
            </Card>
          ) : (
            referrals
              .filter(r => r.status === 'pending')
              .map((referral) => {
                const referrer = clients.find(c => c.id === referral.referrerId);
                return (
                  <Card key={referral.id} className={`glass-effect neo-shadow ${referral.contactedAt ? 'opacity-60 border-2 border-green-500' : ''}`}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-lg">{referral.referredName}</p>
                            {referral.contactedAt && (
                              <span className="text-xs bg-green-600 text-white px-2 py-1 rounded-full flex items-center gap-1">
                                <Check className="h-3 w-3" />
                                Contatado
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{referral.referredPhone}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Indicado por: <span className="font-medium text-primary">{referrer?.name || 'Desconhecido'}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Data: {new Date(referral.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                          {referral.contactedAt && (
                            <>
                              <p className="text-xs text-green-600 font-medium mt-1">
                                Contatado em: {new Date(referral.contactedAt).toLocaleDateString('pt-BR')} às {new Date(referral.contactedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              {referral.contactNotes && (
                                <p className="text-xs text-muted-foreground mt-1 italic">
                                  Observações: {referral.contactNotes}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button
                            size="lg"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => {
                              const message = `Olá ${referral.referredName}! Tudo bem? Meu nome é Victor, da Barbearia Spazio di Vito. O ${referrer?.name || 'seu amigo'} indicou você para conhecer nossa barbearia! Gostaríamos de convidá-lo para viver a experiência Spazio. Quando podemos agendar um horário para você? 💈✂️`;
                              const phone = (referral.referredPhone || '').replace(/\D/g, '');
                              window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(message)}`, '_blank');
                            }}
                          >
                            <MessageCircle className="h-5 w-5 mr-2" />
                            WhatsApp
                          </Button>
                          {!referral.convertedToVisit && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                              onClick={() => {
                                if (confirm(`Confirmar que ${referral.referredName} visitou a barbearia? (+10 pontos)`)) {
                                  markAsVisitedMutation.mutate({ referralId: referral.id });
                                }
                              }}
                            >
                              <Check className="h-4 w-4 mr-2" />
                              Marcar como Visitou
                            </Button>
                          )}
                          {!referral.contactedAt && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                              onClick={() => {
                                setSelectedReferralForContact(referral.id);
                                setContactNotesOpen(true);
                              }}
                            >
                              <Check className="h-4 w-4 mr-2" />
                              Marcar como Contatado
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
          )}
        </div>
      </div>

      {/* Modal: Lista de Todas as Indicações */}
      <Dialog open={allReferralsOpen} onOpenChange={setAllReferralsOpen}>
        <DialogContent className="glass-effect max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Todas as Indicações</DialogTitle>
            <DialogDescription>
              Lista completa de indicações registradas no sistema
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {allReferrals.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma indicação registrada ainda</p>
            ) : (
              allReferrals.map((referral) => {
                const referrer = clients.find(c => c.id === referral.referrerId);
                return (
                  <Card key={referral.id} className="bg-card/50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold text-lg">{referral.referredName}</p>
                          <p className="text-sm text-muted-foreground">{referral.referredEmail}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Indicado por: <span className="font-medium text-foreground">{referrer?.name || 'Desconhecido'}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Data: {new Date(referral.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs px-2 py-1 rounded ${
                            referral.status === 'converted' 
                              ? 'bg-success/20 text-success' 
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {referral.status === 'converted' ? 'Convertido' : 'Pendente'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Lista de Conversões para o Clube */}
      <Dialog open={conversionsListOpen} onOpenChange={setConversionsListOpen}>
        <DialogContent className="glass-effect max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Conversões para o Clube</DialogTitle>
            <DialogDescription>
              Novos membros do clube e seus indicadores
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {convertedReferrals.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma conversão registrada ainda</p>
            ) : (
              convertedReferrals.map((referral) => {
                const referrer = clients.find(c => c.id === referral.referrerId);
                return (
                  <Card key={referral.id} className="bg-success/10 border-success/30">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold text-lg text-success">{referral.referredName}</p>
                          <p className="text-sm text-muted-foreground">{referral.referredEmail}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Indicado por: <span className="font-medium text-success">{referrer?.name || 'Desconhecido'}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Data de conversão: {referral.convertedAt ? new Date(referral.convertedAt).toLocaleDateString('pt-BR') : 'N/A'}
                          </p>
                        </div>
                        <div className="text-success font-bold text-xl">
                          +20 pts
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Gerenciar Clientes */}
      <Dialog open={manageClientsOpen} onOpenChange={setManageClientsOpen}>
        <DialogContent className="glass-effect max-w-5xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gerenciar Clientes</DialogTitle>
            <DialogDescription>
              Lista completa de clientes cadastrados no sistema
            </DialogDescription>
          </DialogHeader>
          
          {/* Filtro de Período */}
          <div className="flex items-center gap-6 flex-wrap mb-4 p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-4">
              <Calendar className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Filtrar por período:</span>
              <Select value={clientDateFilter} onValueChange={setClientDateFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os períodos</SelectItem>
                  <SelectItem value="today">Hoje</SelectItem>
                  <SelectItem value="7days">Últimos 7 dias</SelectItem>
                  <SelectItem value="30days">Últimos 30 dias</SelectItem>
                  <SelectItem value="custom">Período personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {clientDateFilter === 'custom' && (
              <Popover open={clientCalendarOpen} onOpenChange={setClientCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                    <Calendar className="mr-2 h-4 w-4" />
                    {clientCustomDateRange.from && clientCustomDateRange.to ? (
                      <>
                        {format(clientCustomDateRange.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                        {format(clientCustomDateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                      </>
                    ) : (
                      <span>Selecione o período</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="range"
                    selected={{ from: clientCustomDateRange.from, to: clientCustomDateRange.to }}
                    onSelect={(range) => {
                      setClientCustomDateRange({ from: range?.from, to: range?.to });
                      if (range?.from && range?.to) {
                        setClientCalendarOpen(false);
                      }
                    }}
                    locale={ptBR}
                    numberOfMonths={2}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          </div>

          <div className="space-y-2">
            {filteredClientsForManagement.length === 0 ? (
              <Card className="glass-effect">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    Nenhum cliente encontrado no período selecionado.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredClientsForManagement.map((client) => (
                <Card key={client.id} className="glass-effect hover:border-primary/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{client.name}</h3>
                          {client.barber && (
                            <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                              {client.barber}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{client.email}</p>
                        {client.phone && (
                          <p className="text-xs text-muted-foreground mt-1">{client.phone}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          Cadastrado em: {new Date(client.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                        <div className="mt-2">
                          <span className="text-sm font-medium text-primary">
                            {client.totalPoints} pontos acumulados
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedClientForEdit(client);
                            setEditClientOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs"
                          onClick={() => {
                            const clientReferrals = referrals.filter(r => r.referrerId === client.id && r.status === 'pending' && !r.contactedAt);
                            if (clientReferrals.length === 0) {
                              toast.error('Este cliente não possui indicados pendentes de contato');
                              return;
                            }
                            // Gerar lista formatada para copiar
                            let listText = `📋 LISTA DE INDICADOS - ${client.name}\n`;
                            listText += `Total: ${clientReferrals.length} contatos\n`;
                            listText += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
                            
                            clientReferrals.forEach((ref, index) => {
                              const phone = ref.referredPhone.replace(/\D/g, '');
                              listText += `${index + 1}. ${ref.referredName}\n`;
                              listText += `   📱 ${ref.referredPhone}\n`;
                              listText += `   💬 Olá ${ref.referredName}! Tudo bem? Meu nome é Victor, da Barbearia Spazio di Vito. O ${client.name} indicou você para conhecer nossa barbearia! Gostaríamos de convidá-lo para viver a experiência Spazio. Quando podemos agendar um horário para você? 💈✂️\n`;
                              listText += `   🔗 https://wa.me/55${phone}\n\n`;
                            });
                            
                            // Copiar para área de transferência
                            navigator.clipboard.writeText(listText).then(() => {
                              toast.success(`Lista com ${clientReferrals.length} contato(s) copiada! Cole no WhatsApp Web.`);
                            }).catch(() => {
                              toast.error('Erro ao copiar. Tente novamente.');
                            });
                          }}
                        >
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Copiar Lista ({referrals.filter(r => r.referrerId === client.id && r.status === 'pending' && !r.contactedAt).length})
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Editar Cliente */}
      <Dialog open={editClientOpen} onOpenChange={setEditClientOpen}>
        <DialogContent className="glass-effect">
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogDescription>
              Atualize as informações do cliente
            </DialogDescription>
          </DialogHeader>
          {selectedClientForEdit && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const barberValue = formData.get("barber") as string;
                updateClientMutation.mutate({
                  id: selectedClientForEdit.id,
                  name: formData.get("name") as string,
                  email: formData.get("email") as string,
                  phone: formData.get("phone") as string || undefined,
                  barber: barberValue ? (barberValue as "Hierro" | "Cauê" | "Ariel" | "Leandro") : undefined,
                });
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="edit-name">Nome Completo *</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={selectedClientForEdit.name}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  name="email"
                  type="email"
                  defaultValue={selectedClientForEdit.email}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Telefone</Label>
                <Input
                  id="edit-phone"
                  name="phone"
                  type="tel"
                  defaultValue={selectedClientForEdit.phone || ""}
                />
              </div>
              <div>
                <Label htmlFor="edit-barber">Barbeiro Responsável</Label>
                <Select name="barber" defaultValue={selectedClientForEdit.barber || undefined}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o barbeiro" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hierro">Hierro</SelectItem>
                    <SelectItem value="Cauê">Cauê</SelectItem>
                    <SelectItem value="Ariel">Ariel</SelectItem>
                    <SelectItem value="Leandro">Leandro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditClientOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  Salvar Alterações
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal: Observações de Contato */}
      <Dialog open={contactNotesOpen} onOpenChange={setContactNotesOpen}>
        <DialogContent className="glass-effect">
          <DialogHeader>
            <DialogTitle>Marcar como Contatado</DialogTitle>
            <DialogDescription>
              Adicione observações sobre o resultado da conversa (opcional)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="contactNotes">Observações</Label>
              <Textarea
                id="contactNotes"
                placeholder="Ex: Agendou para próxima semana, Não tem interesse no momento, Ligar novamente em 15 dias..."
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setContactNotesOpen(false);
                  setContactNotes("");
                  setSelectedReferralForContact(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  if (selectedReferralForContact) {
                    markAsContactedMutation.mutate({ 
                      referralId: selectedReferralForContact,
                      notes: contactNotes.trim() || undefined
                    });
                  }
                }}
              >
                <Check className="h-4 w-4 mr-2" />
                Confirmar Contato
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
