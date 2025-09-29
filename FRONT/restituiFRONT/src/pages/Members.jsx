import { Button } from "@/components/ui/button";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Filter,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link, useSearchParams } from "react-router-dom";
import memberService from "@/services/memberService";
import { useAuth } from "@/context/AuthContext";

function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalMembers, setTotalMembers] = useState(0);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Get current values from URL
  const searchTerm = searchParams.get("search") || "";
  const genderFilter = searchParams.get("gender") || "";
  const ageFilter = searchParams.get("age") || "";

  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    loadMembers();
  }, [searchTerm, genderFilter, ageFilter]);

  // Debounce para pesquisa em tempo real
  useEffect(() => {
    const delayTimer = setTimeout(() => {
      const newParams = new URLSearchParams(searchParams);

      if (searchInput.trim()) {
        newParams.set("search", searchInput.trim());
      } else {
        newParams.delete("search");
      }

      setSearchParams(newParams);
    }, 300); // Delay de 300ms

    return () => clearTimeout(delayTimer);
  }, [searchInput, searchParams, setSearchParams]);

  const loadMembers = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError("");

      // Verificar cache local (válido por 5 minutos)
      const cacheTime = localStorage.getItem("members_cache_time");
      const cachedMembers = localStorage.getItem("members_cache");
      const now = Date.now();
      const cacheExpiration = 5 * 60 * 1000; // 5 minutos

      if (
        !forceRefresh &&
        cacheTime &&
        cachedMembers &&
        now - parseInt(cacheTime) < cacheExpiration
      ) {
        // Usar dados do cache
        const cached = JSON.parse(cachedMembers);
        let filteredMembers = cached;

        // Aplicar filtros localmente
        filteredMembers = applyFilters(
          cached,
          searchTerm,
          genderFilter,
          ageFilter
        );

        setMembers(filteredMembers);
        setTotalMembers(filteredMembers.length);
        setLoading(false);
        return;
      }

      // Buscar dados do servidor
      const response = await memberService.getMembers(1, 1000, ""); // Sem filtro no servidor

      const allMembers = response.members || [];

      // Salvar no cache
      localStorage.setItem("members_cache", JSON.stringify(allMembers));
      localStorage.setItem("members_cache_time", now.toString());

      // Aplicar filtros localmente
      const filteredMembers = applyFilters(
        allMembers,
        searchTerm,
        genderFilter,
        ageFilter
      );

      setMembers(filteredMembers);
      setTotalMembers(filteredMembers.length);
    } catch (error) {
      setError(error.message);
      console.error("Erro ao carregar membros:", error);
    } finally {
      setLoading(false);
    }
  };

  // Função para aplicar todos os filtros
  const applyFilters = (membersList, search, gender, age) => {
    let filtered = membersList;

    // Filtro de pesquisa
    if (search) {
      filtered = filtered.filter(
        (member) =>
          member.name?.toLowerCase().includes(search.toLowerCase()) ||
          member.whatsapp?.includes(search)
      );
    }

    // Filtro de gênero
    if (gender) {
      filtered = filtered.filter((member) => member.gender === gender);
    }

    // Filtro de idade
    if (age) {
      switch (age) {
        case "young":
          filtered = filtered.filter(
            (member) => member.age && member.age <= 25
          );
          break;
        case "adult":
          filtered = filtered.filter(
            (member) => member.age && member.age > 25 && member.age <= 60
          );
          break;
        case "senior":
          filtered = filtered.filter((member) => member.age && member.age > 60);
          break;
      }
    }

    // Ordenar alfabeticamente por nome
    filtered.sort((a, b) => {
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();
      return nameA.localeCompare(nameB, 'pt-BR');
    });

    return filtered;
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setSearchParams(new URLSearchParams());
  };

  const handleFilterChange = (filterType, value) => {
    const newParams = new URLSearchParams(searchParams);

    if (value) {
      newParams.set(filterType, value);
    } else {
      newParams.delete(filterType);
    }

    setSearchParams(newParams);
  };

  const handleRefresh = () => {
    // Força atualização dos dados do servidor
    loadMembers(true);
  };

  const handleDelete = async (id) => {
    if (!isAdmin()) {
      toast.error("Apenas administradores podem excluir membros");
      return;
    }

    try {
      await memberService.deleteMember(id);
      toast.success("Membro excluído com sucesso!");
      // Invalidar cache e recarregar
      handleRefresh();
    } catch (error) {
      toast.error("Erro ao excluir membro", {
        description: error.message,
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando membros...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Membros</h1>
            <p className="text-gray-600">
              Gerencie os membros da Igreja Restitui ({totalMembers} membros)
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <Button
              variant="outline"
              onClick={handleRefresh}
              className="flex items-center gap-2"
              disabled={loading}
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Atualizar
            </Button>
            <Button asChild className="flex items-center gap-2">
              <Link to="/members/new">
                <Plus className="h-4 w-4" />
                Novo Membro
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Digite para buscar por nome ou WhatsApp..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Filtros
          </Button>
          {(searchTerm || genderFilter || ageFilter) && (
            <Button variant="outline" onClick={clearAllFilters}>
              <X className="h-4 w-4 mr-2" />
              Limpar
            </Button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg border">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Gender Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gênero
                </label>
                <select
                  value={genderFilter}
                  onChange={(e) => handleFilterChange("gender", e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                </select>
              </div>

              {/* Age Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Faixa Etária
                </label>
                <select
                  value={ageFilter}
                  onChange={(e) => handleFilterChange("age", e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todas as idades</option>
                  <option value="young">Jovens (até 25 anos)</option>
                  <option value="adult">Adultos (26-60 anos)</option>
                  <option value="senior">Idosos (60+ anos)</option>
                </select>
              </div>

              {/* Quick Actions */}
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={clearAllFilters}
                  className="w-full"
                >
                  Limpar Filtros
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Active Filters Display */}
        {(searchTerm || genderFilter || ageFilter) && (
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600">Filtros ativos:</span>
            {searchTerm && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                "{searchTerm}"
                <button
                  onClick={() => handleFilterChange("search", "")}
                  className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {genderFilter && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {genderFilter === "masculino" ? "Masculino" : "Feminino"}
                <button
                  onClick={() => handleFilterChange("gender", "")}
                  className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-green-400 hover:bg-green-200 hover:text-green-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {ageFilter && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {ageFilter === "young"
                  ? "Jovens"
                  : ageFilter === "adult"
                  ? "Adultos"
                  : "Idosos"}
                <button
                  onClick={() => handleFilterChange("age", "")}
                  className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-purple-400 hover:bg-purple-200 hover:text-purple-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 border border-red-200 rounded-md bg-red-50">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Members Table */}
      <div className="bg-white rounded-lg shadow border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nome
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Idade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gênero
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  WhatsApp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data Cadastro
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {members.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    {searchTerm
                      ? "Nenhum membro encontrado"
                      : "Nenhum membro cadastrado"}
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {member.name || "Nome não informado"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {member.age || "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {member.gender === "masculino"
                          ? "Masculino"
                          : member.gender === "feminino"
                          ? "Feminino"
                          : "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {member.whatsapp ? (
                          <a
                            href={`https://wa.me/55${member.whatsapp.replace(
                              /\D/g,
                              ""
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-600 hover:text-green-700 hover:underline"
                          >
                            {member.whatsapp}
                          </a>
                        ) : (
                          "-"
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(member.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/members/${member.id}`}
                          className="text-blue-600 hover:text-blue-900"
                          title="Ver detalhes"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {isAdmin() && (
                          <>
                            <Link
                              to={`/members/${member.id}/edit`}
                              className="text-green-600 hover:text-green-900"
                              title="Editar membro"
                            >
                              <Edit className="h-4 w-4" />
                            </Link>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <button
                                  className="text-red-600 hover:text-red-900"
                                  title="Excluir membro"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Confirmar exclusão
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza que deseja excluir este membro?
                                    Esta ação não pode ser desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>
                                    Cancelar
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(member.id)}
                                  >
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Info Footer */}
        <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Mostrando <span className="font-medium">{totalMembers}</span>{" "}
                membros
                {(searchTerm || genderFilter || ageFilter) && (
                  <span className="text-blue-600 ml-2">
                    (com filtros aplicados)
                  </span>
                )}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">
                Cache válido por 5 minutos
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Members;
