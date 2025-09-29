import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Users,
  FileText,
  Plus,
  TrendingUp,
  Mail,
  Download,
  RefreshCw,
  Calendar,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import dashboardService from "@/services/dashboardService";
import memberService from "@/services/memberService";
import { useAuth } from "@/context/AuthContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

function Dashboard() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [membersData, setMembersData] = useState(null);
  const [individualMembers, setIndividualMembers] = useState([]);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [sending, setSending] = useState(false);

  const { isAdmin } = useAuth();

  // Função para buscar membros individuais para o gráfico de idade por gênero
  const loadMembersForChart = useCallback(async () => {
    try {
      // Buscar todos os membros (sem paginação para o gráfico)
      const response = await memberService.getMembers(1, 1000); // Limite alto para pegar todos
      if (response && response.members) {
        setIndividualMembers(response.members);
      }
    } catch (error) {
      console.error("Erro ao carregar membros para gráfico:", error);
    }
  }, []);

  const loadStats = useCallback(async () => {
    const defaultStats = [
      {
        name: "Total de Membros",
        value: "0",
        change: "membros cadastrados",
        changeType: "increase",
        icon: Users,
      },
      {
        name: "Membros Masculinos",
        value: "0",
        change: "0%",
        changeType: "increase",
        icon: TrendingUp,
      },
      {
        name: "Membros Femininos",
        value: "0",
        change: "0%",
        changeType: "increase",
        icon: FileText,
      },
    ];
    try {
      setLoading(true);
      setError("");

      // Verificar cache local (válido por 5 minutos)
      const cacheTime = localStorage.getItem("dashboard_cache_time");
      const cachedStats = localStorage.getItem("dashboard_cache");
      const cachedChartData = localStorage.getItem("chart_cache");
      const now = Date.now();
      const cacheExpiration = 5 * 60 * 1000; // 5 minutos

      if (
        cacheTime &&
        cachedStats &&
        cachedChartData &&
        now - parseInt(cacheTime) < cacheExpiration
      ) {
        // Usar dados do cache
        const parsedStats = JSON.parse(cachedStats);
        const parsedChartData = JSON.parse(cachedChartData);
        console.log("Using cached data:", {
          stats: parsedStats,
          chartData: parsedChartData,
        });
        setStats(parsedStats);
        setMembersData(parsedChartData);
        setLoading(false);
        return;
      }

      // Verificar se o usuário é admin antes de buscar dados do servidor
      if (!isAdmin()) {
        console.log("Usuário não-admin: usando dados padrão");
        setStats(defaultStats);
        setLoading(false);
        return;
      }

      // Buscar dados do servidor
      const response = await dashboardService.getStats();

      if (response && response.summary && response.demographics) {
        // Nova estrutura da API
        const totalMembers = response.summary.totalMembers || 0;
        const maleMembers = response.demographics.gender?.masculino?.count || 0;
        const femaleMembers =
          response.demographics.gender?.feminino?.count || 0;

        // Converter distribuição de idade para o formato esperado
        const ageStats = {};
        if (response.demographics.age?.distribution) {
          response.demographics.age.distribution.forEach((item) => {
            ageStats[item.ageGroup] = item.count;
          });
        }

        // Armazenar dados para os gráficos
        const chartData = {
          genderStats: { masculino: maleMembers, feminino: femaleMembers },
          totalMembers,
          ageStats,
          ageStatistics: response.demographics.age?.statistics || {},
          growth: response.growth || {},
          lastUpdated: response.summary.lastUpdated,
        };
        console.log("Chart data from API:", chartData);
        console.log(
          "Age distribution from API:",
          response.demographics.age?.distribution
        );
        setMembersData(chartData);

        const malePercentage =
          response.demographics.gender?.masculino?.percentage || 0;
        const femalePercentage =
          response.demographics.gender?.feminino?.percentage || 0;
        const averageAge = response.demographics.age?.statistics?.average || 0;

        const newStats = [
          {
            name: "Total de Membros",
            value: totalMembers.toString(),
            change: `Atualizado em ${new Date(
              response.summary.lastUpdated
            ).toLocaleDateString("pt-BR")}`,
            changeType: "increase",
            icon: Users,
          },
          {
            name: "Membros Masculinos",
            value: maleMembers.toString(),
            change: `${malePercentage.toFixed(1)}% do total`,
            changeType: "increase",
            icon: TrendingUp,
          },
          {
            name: "Membros Femininos",
            value: femaleMembers.toString(),
            change: `${femalePercentage.toFixed(1)}% do total`,
            changeType: "increase",
            icon: Users,
          },
          {
            name: "Idade Média",
            value: `${averageAge.toFixed(1)} anos`,
            change: `Variação: ${
              response.demographics.age?.statistics?.minimum || 0
            }-${response.demographics.age?.statistics?.maximum || 0} anos`,
            changeType: "increase",
            icon: Calendar,
          },
        ];

        // Salvar no cache
        localStorage.setItem("dashboard_cache", JSON.stringify(newStats));
        localStorage.setItem("chart_cache", JSON.stringify(chartData));
        localStorage.setItem("dashboard_cache_time", now.toString());

        setStats(newStats);
      } else if (response && (response.genderStats || response.totalMembers)) {
        // Estrutura antiga da API (fallback)
        const totalMembers = response.totalMembers || 0;
        const maleMembers = response.genderStats?.masculino || 0;
        const femaleMembers = response.genderStats?.feminino || 0;

        // Armazenar dados para os gráficos (formato antigo)
        const chartData = {
          genderStats: { masculino: maleMembers, feminino: femaleMembers },
          totalMembers,
          ageStats: response.ageStats || {},
        };
        console.log("Chart data from old API structure:", chartData);
        setMembersData(chartData);

        const newStats = [
          {
            name: "Total de Membros",
            value: totalMembers.toString(),
            change: "membros cadastrados",
            changeType: "increase",
            icon: Users,
          },
          {
            name: "Membros Masculinos",
            value: maleMembers.toString(),
            change: `${
              totalMembers > 0
                ? ((maleMembers / totalMembers) * 100).toFixed(1)
                : 0
            }%`,
            changeType: "increase",
            icon: TrendingUp,
          },
          {
            name: "Membros Femininos",
            value: femaleMembers.toString(),
            change: `${
              totalMembers > 0
                ? ((femaleMembers / totalMembers) * 100).toFixed(1)
                : 0
            }%`,
            changeType: "increase",
            icon: FileText,
          },
        ];

        // Salvar no cache
        localStorage.setItem("dashboard_cache", JSON.stringify(newStats));
        localStorage.setItem("chart_cache", JSON.stringify(chartData));
        localStorage.setItem("dashboard_cache_time", now.toString());

        setStats(newStats);
      } else {
        setStats(defaultStats);
      }
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
      setError("Erro ao carregar estatísticas. Usando dados padrão.");
      setStats(defaultStats);
    } finally {
      setLoading(false);
    }
  }, []);

  // Função para limpar cache e recarregar dados
  const clearCacheAndReload = () => {
    localStorage.removeItem("dashboard_cache");
    localStorage.removeItem("chart_cache");
    localStorage.removeItem("dashboard_cache_time");
    loadStats();
  };

  useEffect(() => {
    loadStats();
    loadMembersForChart();
  }, [loadStats, loadMembersForChart]);

  // Função para gerar PDF
  const generatePDF = () => {
    const totalMembers = parseInt(stats[0]?.value || "0");
    const maleMembers = parseInt(stats[1]?.value || "0");
    const femaleMembers = parseInt(stats[2]?.value || "0");

    // Usar dados reais da API se disponíveis
    const ageGroups = membersData?.ageStats || {};
    const ageStatistics = membersData?.ageStatistics || {};

    // Calcular distribuição real por idade e gênero usando dados individuais
    let realAgeGenderDistribution = {};
    if (individualMembers && individualMembers.length > 0) {
      individualMembers.forEach((member) => {
        const ageGroup = getAgeGroup(member.age);
        const gender = member.gender;

        if (!realAgeGenderDistribution[ageGroup]) {
          realAgeGenderDistribution[ageGroup] = {
            masculino: 0,
            feminino: 0,
            total: 0,
          };
        }

        realAgeGenderDistribution[ageGroup][gender] =
          (realAgeGenderDistribution[ageGroup][gender] || 0) + 1;
        realAgeGenderDistribution[ageGroup].total += 1;
      });
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Paleta de cores profissional
    const colors = {
      primary: [28, 37, 54], // Azul escuro corporativo
      secondary: [0, 102, 204], // Azul médio
      accent: [255, 152, 0], // Laranja corporativo
      lightBlue: [240, 248, 255], // Azul muito claro
      gray: [107, 114, 128], // Cinza médio
      lightGray: [249, 250, 251], // Cinza claro
      white: [255, 255, 255],
      success: [34, 197, 94], // Verde
      warning: [251, 191, 36], // Amarelo
      pink: [219, 39, 119], // Rosa para feminino
    };

    // CABEÇALHO COMPACTO
    doc.setFillColor(...colors.primary);
    doc.rect(0, 0, pageWidth, 35, "F");

    // Logo placeholder (círculo com iniciais)
    doc.setFillColor(...colors.accent);
    doc.circle(20, 17.5, 8, "F");
    doc.setTextColor(...colors.white);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("IR", 20, 19.5, { align: "center" });

    // Título principal
    doc.setTextColor(...colors.white);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("RELATÓRIO DE MEMBROS", 35, 18);

    // Data e número do relatório
    const currentDate = new Date();
    const dateString = currentDate.toLocaleDateString("pt-BR");
    const reportNumber = `REL-${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`${dateString} | ${reportNumber}`, 35, 27);

    let currentY = 45;

    // SEÇÃO DE RESUMO EXECUTIVO
    doc.setFillColor(...colors.lightBlue);
    doc.rect(15, currentY, pageWidth - 30, 40, "F");
    doc.setDrawColor(...colors.secondary);
    doc.setLineWidth(1);
    doc.rect(15, currentY, pageWidth - 30, 40, "S");

    // Título da seção
    doc.setTextColor(...colors.primary);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("RESUMO EXECUTIVO", 20, currentY + 12);

    // Linha divisória
    doc.setDrawColor(...colors.accent);
    doc.setLineWidth(2);
    doc.line(20, currentY + 16, 70, currentY + 16);

    // KPIs principais
    const malePercentage =
      totalMembers > 0 ? ((maleMembers / totalMembers) * 100).toFixed(1) : 0;
    const femalePercentage =
      totalMembers > 0 ? ((femaleMembers / totalMembers) * 100).toFixed(1) : 0;

    doc.setTextColor(...colors.gray);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("MEMBROS ATIVOS", 20, currentY + 26);

    doc.setTextColor(...colors.primary);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(totalMembers.toString(), 20, currentY + 32);

    // Distribuição por gênero com ícones visuais
    doc.setTextColor(...colors.gray);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("DISTRIBUIÇÃO", 80, currentY + 26);

    doc.setTextColor(...colors.secondary);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`M: ${maleMembers} (${malePercentage}%)`, 80, currentY + 32);

    doc.setTextColor(...colors.pink);
    doc.text(`F: ${femaleMembers} (${femalePercentage}%)`, 115, currentY + 32);

    // Idade média
    if (ageStatistics.average) {
      doc.setTextColor(...colors.gray);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("IDADE MÉDIA", 160, currentY + 26);

      doc.setTextColor(...colors.success);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(`${ageStatistics.average} anos`, 160, currentY + 32);
    }

    currentY += 55;

    // Usar dados reais dos membros individuais ou dados da API como fallback
    let genderDistribution = [];

    if (Object.keys(realAgeGenderDistribution).length > 0) {
      // Usar dados reais calculados dos membros individuais
      const orderedAgeGroups = [
        "Crianças (0-12)",
        "Adolescentes (13-17)",
        "Jovens (18-25)",
        "Jovens Adultos (26-35)",
        "Adultos (36-50)",
        "Adultos Maduros (51-65)",
        "Idosos (65+)",
      ];

      genderDistribution = orderedAgeGroups
        .filter(
          (group) =>
            realAgeGenderDistribution[group] &&
            realAgeGenderDistribution[group].total > 0
        )
        .map((group) => ({
          label: group,
          total: realAgeGenderDistribution[group].total,
          male: realAgeGenderDistribution[group].masculino,
          female: realAgeGenderDistribution[group].feminino,
          percentage:
            totalMembers > 0
              ? (
                  (realAgeGenderDistribution[group].total / totalMembers) *
                  100
                ).toFixed(1)
              : 0,
        }));
    } else if (ageGroups && Object.keys(ageGroups).length > 0) {
      // Usar dados da API (apenas totais por idade, sem divisão por gênero)
      genderDistribution = Object.keys(ageGroups).map((ageGroup) => ({
        label: ageGroup,
        total: ageGroups[ageGroup],
        male: "N/D", // Não disponível
        female: "N/D", // Não disponível
        percentage:
          totalMembers > 0
            ? ((ageGroups[ageGroup] / totalMembers) * 100).toFixed(1)
            : 0,
      }));
    } else {
      // Fallback com dados simulados
      const young = Math.floor(totalMembers * 0.3);
      const youngAdult = Math.floor(totalMembers * 0.35);
      const mature = Math.floor(totalMembers * 0.25);
      const senior = totalMembers - young - youngAdult - mature;

      genderDistribution = [
        {
          label: "18-30 anos",
          total: young,
          male: "N/D",
          female: "N/D",
          percentage:
            totalMembers > 0 ? ((young / totalMembers) * 100).toFixed(1) : 0,
        },
        {
          label: "31-50 anos",
          total: youngAdult,
          male: "N/D",
          female: "N/D",
          percentage:
            totalMembers > 0
              ? ((youngAdult / totalMembers) * 100).toFixed(1)
              : 0,
        },
        {
          label: "51-70 anos",
          total: mature,
          male: "N/D",
          female: "N/D",
          percentage:
            totalMembers > 0 ? ((mature / totalMembers) * 100).toFixed(1) : 0,
        },
        {
          label: "71+ anos",
          total: senior,
          male: "N/D",
          female: "N/D",
          percentage:
            totalMembers > 0 ? ((senior / totalMembers) * 100).toFixed(1) : 0,
        },
      ];
    }

    // SEÇÃO DE ANÁLISE DEMOGRÁFICA
    doc.setTextColor(...colors.primary);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("ANÁLISE DEMOGRÁFICA", 20, currentY);

    // Linha divisória
    doc.setDrawColor(...colors.accent);
    doc.setLineWidth(1);
    doc.line(20, currentY + 2, 80, currentY + 2);

    const hasGenderByAge =
      genderDistribution.length > 0 && genderDistribution[0].male !== "N/D";

    const tableConfig1 = {
      startY: currentY + 8,
      head: [
        [
          "Faixa Etária",
          "Total",
          hasGenderByAge ? "Masculino" : "M*",
          hasGenderByAge ? "Feminino" : "F*",
          "Percentual",
        ],
      ],
      body: genderDistribution.map((item) => [
        item.label,
        item.total.toString(),
        typeof item.male === "number" ? item.male.toString() : item.male,
        typeof item.female === "number" ? item.female.toString() : item.female,
        `${item.percentage}%`,
      ]),
      theme: "striped",
      headStyles: {
        fillColor: colors.primary,
        textColor: colors.white,
        fontSize: 10,
        fontStyle: "bold",
        halign: "center",
      },
      bodyStyles: {
        fontSize: 9,
        textColor: colors.gray,
        halign: "center",
      },
      alternateRowStyles: {
        fillColor: colors.lightGray,
      },
      columnStyles: {
        0: { halign: "left", cellWidth: 50 },
        1: { halign: "center", cellWidth: 20 },
        2: { halign: "center", cellWidth: 25, textColor: colors.secondary },
        3: { halign: "center", cellWidth: 25, textColor: colors.pink },
        4: { halign: "center", cellWidth: 25, fontStyle: "bold" },
      },
      margin: { left: (pageWidth - 145) / 2 },
    };

    autoTable(doc, tableConfig1);
    currentY = doc.lastAutoTable.finalY + 15;

    // SEÇÃO DE ANÁLISE POR GÊNERO
    doc.setTextColor(...colors.primary);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("ANÁLISE POR GÊNERO", 20, currentY);

    // Linha divisória
    doc.setDrawColor(...colors.accent);
    doc.setLineWidth(1);
    doc.line(20, currentY + 2, 90, currentY + 2);

    // Determinar faixa etária predominante
    const predominantAge =
      genderDistribution.length > 0
        ? genderDistribution.reduce((prev, current) =>
            prev.total > current.total ? prev : current
          )
        : { label: "N/A", total: 0, percentage: "0" };

    const tableConfig2 = {
      startY: currentY + 8,
      head: [["Métrica", "Valor", "Percentual"]],
      body: [
        ["Total de Membros", totalMembers.toString(), "100%"],
        ["Membros Masculinos", maleMembers.toString(), `${malePercentage}%`],
        ["Membros Femininos", femaleMembers.toString(), `${femalePercentage}%`],
        [
          "Faixa Etária Predominante",
          `${predominantAge.label}`,
          `${predominantAge.percentage}%`,
        ],
        [
          "Total de Faixas Etárias",
          genderDistribution.length.toString(),
          "N/A",
        ],
      ],
      theme: "striped",
      headStyles: {
        fillColor: colors.secondary,
        textColor: colors.white,
        fontSize: 11,
        fontStyle: "bold",
        halign: "center",
      },
      bodyStyles: {
        fontSize: 10,
        textColor: colors.gray,
        halign: "left",
      },
      alternateRowStyles: {
        fillColor: colors.lightBlue,
      },
      columnStyles: {
        0: { cellWidth: 70, halign: "left", fontStyle: "bold" },
        1: { cellWidth: 40, halign: "center", textColor: colors.primary },
        2: {
          cellWidth: 35,
          halign: "center",
          textColor: colors.success,
          fontStyle: "bold",
        },
      },
      margin: { left: (pageWidth - 145) / 2 },
    };

    autoTable(doc, tableConfig2);
    currentY = doc.lastAutoTable.finalY + 20;

    // LISTA COMPLETA DE MEMBROS
    if (individualMembers && individualMembers.length > 0) {
      // Verificar se precisa de nova página
      if (currentY > pageHeight - 100) {
        doc.addPage();
        currentY = 20;
      }

      doc.setTextColor(...colors.primary);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("LISTA DE MEMBROS", 20, currentY);

      // Linha divisória
      doc.setDrawColor(...colors.accent);
      doc.setLineWidth(1);
      doc.line(20, currentY + 2, 80, currentY + 2);

      // Ordenar membros alfabeticamente e preparar dados para a tabela
      const sortedMembers = [...individualMembers].sort((a, b) => {
        const nameA = (a.name || "").toLowerCase();
        const nameB = (b.name || "").toLowerCase();
        return nameA.localeCompare(nameB, "pt-BR");
      });

      const membersTableData = sortedMembers.map((member, index) => [
        (index + 1).toString(),
        member.name || "N/I",
        member.age?.toString() || "N/I",
        member.gender === "masculino"
          ? "M"
          : member.gender === "feminino"
          ? "F"
          : "N/I",
        member.whatsapp || "N/I",
      ]);

      const membersTableConfig = {
        startY: currentY + 8,
        head: [["Nº", "Nome", "Idade", "Sexo", "WhatsApp"]],
        body: membersTableData,
        theme: "striped",
        headStyles: {
          fillColor: colors.success,
          textColor: colors.white,
          fontSize: 9,
          fontStyle: "bold",
          halign: "center",
        },
        bodyStyles: {
          fontSize: 8,
          textColor: colors.gray,
          halign: "left",
        },
        alternateRowStyles: {
          fillColor: colors.lightGray,
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 12 },
          1: { halign: "left", cellWidth: 60 },
          2: { halign: "center", cellWidth: 15 },
          3: { halign: "center", cellWidth: 12 },
          4: { halign: "left", cellWidth: 35 },
        },
        margin: { left: (pageWidth - 134) / 2 },
      };

      autoTable(doc, membersTableConfig);
      currentY = doc.lastAutoTable.finalY + 10;
    }

    // Função para adicionar rodapé em qualquer página
    const addFooter = (pageNum = 1) => {
      const footerY = pageHeight - 25;

      // Linha separadora
      doc.setDrawColor(...colors.primary);
      doc.setLineWidth(1);
      doc.line(20, footerY - 5, pageWidth - 20, footerY - 5);

      // Logo/marca no rodapé
      doc.setFillColor(...colors.accent);
      doc.circle(30, footerY + 5, 4, "F");
      doc.setTextColor(...colors.white);
      doc.setFontSize(6);
      doc.setFont("helvetica", "bold");
      doc.text("IR", 30, footerY + 6.5, { align: "center" });

      // Informações do sistema
      doc.setTextColor(...colors.primary);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(
        "Sistema de Gestão Eclesiástica - Igreja Restitui",
        40,
        footerY + 3
      );

      doc.setTextColor(...colors.gray);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(
        `Relatório gerado automaticamente em ${new Date().toLocaleString(
          "pt-BR"
        )}`,
        40,
        footerY + 9
      );

      // Número da página
      doc.setTextColor(...colors.secondary);
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.text(`Página ${pageNum}`, pageWidth - 30, footerY + 6, {
        align: "right",
      });
    };

    // Adicionar rodapé
    const totalPages = doc.internal.pages.length - 1; // Subtrair 1 porque o array inclui uma página vazia inicial

    // Adicionar rodapé em todas as páginas
    for (let i = 1; i <= totalPages; i++) {
      if (i > 1) {
        doc.setPage(i);
      }
      addFooter(i);
    }

    return doc;
  };

  // Função para baixar PDF
  const downloadPDF = () => {
    const doc = generatePDF();
    doc.save(
      `relatorio_membros_igreja_restitui_${
        new Date().toISOString().split("T")[0]
      }.pdf`
    );
  };

  // Função para enviar PDF por email
  const sendPDFByEmail = async () => {
    if (!emailAddress.trim()) {
      toast.error("Por favor, insira um endereço de email válido");
      return;
    }

    try {
      setSending(true);
      const doc = generatePDF();
      const pdfBlob = doc.output("blob");

      const formData = new FormData();
      formData.append(
        "pdf",
        pdfBlob,
        `relatorio_membros_${new Date().toISOString().split("T")[0]}.pdf`
      );
      formData.append("email", emailAddress);
      formData.append("subject", "Relatório de Membros - Igreja Restitui");

      // Fazer requisição para API de envio de email
      const response = await fetch("http://localhost:3001/api/send-email", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        toast.success("Relatório enviado com sucesso!", {
          description: "O PDF foi enviado para o email informado.",
        });
        setShowEmailModal(false);
        setEmailAddress("");
      } else {
        throw new Error("Erro ao enviar email");
      }
    } catch (error) {
      console.error("Erro ao enviar relatório por email:", error);
      toast.error("Erro ao enviar relatório", {
        description: "Tente novamente em alguns instantes.",
      });
    } finally {
      setSending(false);
    }
  };

  // Função auxiliar para determinar a faixa etária
  const getAgeGroup = (age) => {
    if (age >= 0 && age <= 12) return "Crianças (0-12)";
    if (age >= 13 && age <= 17) return "Adolescentes (13-17)";
    if (age >= 18 && age <= 25) return "Jovens (18-25)";
    if (age >= 26 && age <= 35) return "Jovens Adultos (26-35)";
    if (age >= 36 && age <= 50) return "Adultos (36-50)";
    if (age >= 51 && age <= 65) return "Adultos Maduros (51-65)";
    if (age >= 65) return "Idosos (65+)";
    return "Não informado";
  };

  // Configurações dos gráficos
  const getGenderChartData = () => {
    if (!membersData) {
      console.log("No members data for gender chart");
      return null;
    }

    const data = {
      labels: ["Masculino", "Feminino"],
      datasets: [
        {
          data: [
            membersData.genderStats.masculino,
            membersData.genderStats.feminino,
          ],
          backgroundColor: ["#2563eb", "#ec4899"],
          borderColor: ["#1d4ed8", "#db2777"],
          borderWidth: 2,
        },
      ],
    };
    console.log("Gender chart data:", data);
    return data;
  };

  const getAgeDistributionData = () => {
    if (!membersData) return null;

    // Usar dados reais da API se disponíveis
    const ageGroups = membersData.ageStats || {};

    if (Object.keys(ageGroups).length > 0) {
      // Usar dados reais da API
      const labels = Object.keys(ageGroups);
      const data = Object.values(ageGroups);
      const colors = [
        "#10b981",
        "#3b82f6",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
        "#f97316",
      ];

      return {
        labels,
        datasets: [
          {
            label: "Membros",
            data,
            backgroundColor: colors.slice(0, labels.length),
            borderColor: colors
              .slice(0, labels.length)
              .map((color) => color.replace("f", "d")),
            borderWidth: 1,
          },
        ],
      };
    } else {
      // Dados simulados como fallback
      const totalMembers = membersData.totalMembers;
      const young = Math.floor(totalMembers * 0.3);
      const youngAdult = Math.floor(totalMembers * 0.35);
      const mature = Math.floor(totalMembers * 0.25);
      const senior = totalMembers - young - youngAdult - mature;

      return {
        labels: ["18-30 anos", "31-50 anos", "51-70 anos", "71+ anos"],
        datasets: [
          {
            label: "Membros",
            data: [young, youngAdult, mature, senior],
            backgroundColor: ["#10b981", "#3b82f6", "#f59e0b", "#ef4444"],
            borderColor: ["#059669", "#2563eb", "#d97706", "#dc2626"],
            borderWidth: 1,
          },
        ],
      };
    }
  };

  const getAgeByGenderData = () => {
    if (!individualMembers || individualMembers.length === 0) {
      // Fallback para dados gerais se não tiver dados individuais
      if (!membersData) return null;

      const maleMembers = membersData.genderStats.masculino;
      const femaleMembers = membersData.genderStats.feminino;

      return {
        labels: ["Total Geral"],
        datasets: [
          {
            label: "Masculino",
            data: [maleMembers],
            backgroundColor: "#2563eb",
            borderColor: "#1d4ed8",
            borderWidth: 1,
          },
          {
            label: "Feminino",
            data: [femaleMembers],
            backgroundColor: "#ec4899",
            borderColor: "#db2777",
            borderWidth: 1,
          },
        ],
      };
    }

    // Calcular distribuição real por idade e gênero usando dados individuais
    const ageGenderDistribution = {};

    individualMembers.forEach((member) => {
      const ageGroup = getAgeGroup(member.age);
      const gender = member.gender;

      if (!ageGenderDistribution[ageGroup]) {
        ageGenderDistribution[ageGroup] = { masculino: 0, feminino: 0 };
      }

      ageGenderDistribution[ageGroup][gender] =
        (ageGenderDistribution[ageGroup][gender] || 0) + 1;
    });

    // Definir ordem das faixas etárias
    const orderedAgeGroups = [
      "Crianças (0-12)",
      "Adolescentes (13-17)",
      "Jovens (18-25)",
      "Jovens Adultos (26-35)",
      "Adultos (36-50)",
      "Adultos Maduros (51-65)",
      "Idosos (65+)",
    ];

    // Filtrar apenas faixas que têm dados
    const labels = orderedAgeGroups.filter(
      (group) =>
        ageGenderDistribution[group] &&
        (ageGenderDistribution[group].masculino > 0 ||
          ageGenderDistribution[group].feminino > 0)
    );

    const maleData = labels.map(
      (label) => ageGenderDistribution[label]?.masculino || 0
    );
    const femaleData = labels.map(
      (label) => ageGenderDistribution[label]?.feminino || 0
    );

    console.log("Age by gender distribution:", {
      labels,
      maleData,
      femaleData,
      ageGenderDistribution,
    });

    return {
      labels,
      datasets: [
        {
          label: "Masculino",
          data: maleData,
          backgroundColor: "#2563eb",
          borderColor: "#1d4ed8",
          borderWidth: 1,
        },
        {
          label: "Feminino",
          data: femaleData,
          backgroundColor: "#ec4899",
          borderColor: "#db2777",
          borderWidth: 1,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Bem-vindo ao sistema da Igreja Restitui! Aqui está o resumo dos
          membros.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 border border-yellow-200 rounded-md bg-yellow-50">
          <p className="text-yellow-700">{error}</p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-4">
          <Button asChild className="flex items-center gap-2">
            <Link to="/members/new">
              <Plus className="h-4 w-4" />
              Novo Membro
            </Link>
          </Button>
          <Button variant="outline" asChild className="flex items-center gap-2">
            <Link to="/members">
              <Users className="h-4 w-4" />
              Ver Membros
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={clearCacheAndReload}
            className="flex items-center gap-2"
            title="Atualizar dados"
          >
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </Button>
          {isAdmin() && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={downloadPDF}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Baixar Relatório
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowEmailModal(true)}
                className="flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Enviar por Email
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="relative">
        {!isAdmin() && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-100 bg-opacity-50 rounded-lg">
            <div className="text-center p-4">
              <p className="text-lg font-semibold text-gray-700 mb-2">
                📊 Estatísticas Restritas
              </p>
              <p className="text-sm text-gray-600">
                Apenas administradores podem ver estas informações
              </p>
            </div>
          </div>
        )}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 ${!isAdmin() ? 'blur-sm pointer-events-none' : ''}`}>
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.name}
                className="bg-white p-6 rounded-lg shadow border"
              >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    {Icon && typeof Icon === "function" && (
                      <Icon className="h-8 w-8 text-blue-600" />
                    )}
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">
                      {stat.name}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center">
                  <span
                    className={`text-sm font-medium ${
                      stat.changeType === "increase"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Growth Stats */}
      {membersData?.growth && (
        <div className="mb-8 relative">
          {!isAdmin() && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-100 bg-opacity-50 rounded-lg">
              <div className="text-center p-4">
                <p className="text-lg font-semibold text-gray-700 mb-2">
                  📈 Análise Restrita
                </p>
                <p className="text-sm text-gray-600">
                  Apenas administradores podem ver esta análise
                </p>
              </div>
            </div>
          )}
          <div className={`bg-white rounded-lg shadow border p-6 ${!isAdmin() ? 'blur-sm pointer-events-none' : ''}`}>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Análise de Cadastros
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {membersData.growth.last7Days || 0}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Últimos 7 dias
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {membersData.growth.last30Days || 0}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Últimos 30 dias
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {membersData.growth.last90Days || 0}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Últimos 90 dias
                </div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {membersData.growth.lastYear || 0}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Último ano
                </div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-600">
                  {membersData.growth.older || 0}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Mais antigos
                </div>
              </div>
            </div>
            {membersData.growth.last7Days > 0 && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-700">
                  <strong>Atividade Recente:</strong>{" "}
                  {membersData.growth.last7Days} novos membros cadastrados nos
                  últimos 7 dias!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content Grid */}
      <div className="relative">
        {!isAdmin() && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-100 bg-opacity-50 rounded-lg">
            <div className="text-center p-4">
              <p className="text-lg font-semibold text-gray-700 mb-2">
                📊 Gráficos Restritos
              </p>
              <p className="text-sm text-gray-600">
                Apenas administradores podem visualizar os gráficos
              </p>
            </div>
          </div>
        )}
        <div className={`grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 ${!isAdmin() ? 'blur-sm pointer-events-none' : ''}`}>
        {/* Gender Distribution Chart */}
        <div className="bg-white rounded-lg shadow border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Distribuição por Gênero
            </h3>
          </div>
          <div className="p-6">
            <div className="h-64">
              {membersData ? (
                <Doughnut
                  data={getGenderChartData()}
                  options={doughnutOptions}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>Carregando dados do gráfico...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Age Distribution Chart */}
        <div className="bg-white rounded-lg shadow border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Distribuição por Idade
            </h3>
          </div>
          <div className="p-6">
            <div className="h-64">
              {membersData ? (
                <Bar data={getAgeDistributionData()} options={chartOptions} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>Carregando dados do gráfico...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Age by Gender Chart */}
        <div className="bg-white rounded-lg shadow border lg:col-span-2 xl:col-span-1">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Idade por Gênero
            </h3>
          </div>
          <div className="p-6">
            <div className="h-64">
              {membersData ? (
                <Bar data={getAgeByGenderData()} options={chartOptions} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>Carregando dados do gráfico...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Church Info */}
        <div className="bg-white rounded-lg shadow border lg:col-span-2 xl:col-span-3">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Igreja Restitui
            </h3>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <p className="text-gray-900 font-medium mb-1">
                    Sistema de gestão de membros da Igreja Restitui
                  </p>
                  <p className="text-sm text-gray-500">
                    Mantenha os dados dos membros organizados e atualizados
                  </p>
                </div>
              </div>
              {!isAdmin() && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md max-w-md">
                  <p className="text-sm text-yellow-700">
                    Você tem acesso de usuário. Para funcionalidades
                    administrativas, entre em contato com um administrador.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                <Mail className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mt-4 text-center">
                Enviar Relatório por Email
              </h3>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Endereço de Email
                </label>
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  O relatório em PDF será enviado para este endereço
                </p>
              </div>
              <div className="flex gap-4 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowEmailModal(false);
                    setEmailAddress("");
                  }}
                  disabled={sending}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={sendPDFByEmail}
                  disabled={sending || !emailAddress.trim()}
                  className="flex-1"
                >
                  {sending ? "Enviando..." : "Enviar"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
