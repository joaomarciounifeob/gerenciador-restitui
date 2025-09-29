import { Button } from "@/components/ui/button";
import {
  User,
  Phone,
  Calendar,
  ArrowLeft
} from "lucide-react";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import memberService from "@/services/memberService";
import { useAuth } from "@/context/AuthContext";

function EditMember() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    whatsapp: ''
  });

  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  useEffect(() => {
    // Redirect non-admin users
    if (!isAdmin()) {
      navigate('/members');
      return;
    }

    loadMember();
  }, [id, isAdmin, navigate]);

  const loadMember = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await memberService.getMemberById(id);
      const member = response.member || response;

      setFormData({
        name: member.name || '',
        age: member.age?.toString() || '',
        gender: member.gender || '',
        whatsapp: member.whatsapp || ''
      });
    } catch (error) {
      setError(error.message);
      console.error('Erro ao carregar membro:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateWhatsApp = (whatsapp) => {
    const regex = /^\(\d{2}\) \d{5}-\d{4}$/;
    return regex.test(whatsapp);
  };

  const formatWhatsApp = (value) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    // Apply mask: (11) 99999-9999
    if (digits.length <= 2) {
      return digits;
    } else if (digits.length <= 7) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    }
  };

  const handleWhatsAppChange = (e) => {
    const formattedValue = formatWhatsApp(e.target.value);
    setFormData(prev => ({
      ...prev,
      whatsapp: formattedValue
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Validation
    if (!formData.name || !formData.age || !formData.gender) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      setSaving(false);
      return;
    }

    if (formData.age < 1 || formData.age > 120) {
      setError('Por favor, insira uma idade válida (1-120 anos).');
      setSaving(false);
      return;
    }

    if (formData.whatsapp && !validateWhatsApp(formData.whatsapp)) {
      setError('Por favor, insira um WhatsApp válido no formato (00) 00000-0000.');
      setSaving(false);
      return;
    }

    try {
      const memberData = {
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender,
        whatsapp: formData.whatsapp || undefined
      };

      await memberService.updateMember(id, memberData);
      navigate(`/members/${id}`);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando membro...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <button
            onClick={() => navigate(`/members/${id}`)}
            className="mr-4 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Editar Membro</h1>
            <p className="text-gray-600">Atualize as informações do membro</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 border border-red-200 rounded-md bg-red-50">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow border">
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nome */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome Completo *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Digite o nome completo"
                />
              </div>
            </div>

            {/* Idade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Idade *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  min="1"
                  max="120"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex: 25"
                />
              </div>
            </div>

            {/* Gênero */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gênero *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                required
                className="block w-full px-3 py-3 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Selecione o gênero</option>
                <option value="masculino">Masculino</option>
                <option value="feminino">Feminino</option>
              </select>
            </div>

            {/* WhatsApp */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                WhatsApp (opcional)
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleWhatsAppChange}
                  maxLength={15}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Formato: (00) 00000-0000
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/members/${id}`)}
              className="sm:order-1"
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="sm:order-2"
            >
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditMember;