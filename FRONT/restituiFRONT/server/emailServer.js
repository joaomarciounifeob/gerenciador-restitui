import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import multer from "multer";

import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.EMAIL_PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar multer para upload de arquivos em memória
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Configurar transporter do nodemailer
const createTransporter = () => {
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Rota para verificar se o servidor está funcionando
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Email server is running" });
});

// Rota para enviar email com PDF
app.post("/api/send-email", upload.single("pdf"), async (req, res) => {
  try {
    const { email, subject } = req.body;
    const pdfFile = req.file;

    // Validações
    if (!email || !subject || !pdfFile) {
      return res.status(400).json({
        success: false,
        message: "Email, subject e arquivo PDF são obrigatórios",
      });
    }

    // Validar formato do email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Formato de email inválido",
      });
    }

    // Configurar transporter
    const transporter = createTransporter();

    // Configurar opções do email
    const mailOptions = {
      from: {
        name: "Igreja Restitui - Sistema de Gestão",
        address: process.env.EMAIL_USER,
      },
      to: email,
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Relatório de Membros</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 20px; }
            .footer { background-color: #374151; color: white; padding: 15px; border-radius: 0 0 8px 8px; text-align: center; }
            .button { background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0; }
            .highlight { background-color: #dbeafe; padding: 10px; border-radius: 6px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; text-align: center;">📊 Relatório de Membros</h1>
              <p style="margin: 10px 0 0 0; text-align: center;">Igreja Restitui - Sistema de Gestão</p>
            </div>

            <div class="content">
              <h2>Olá!</h2>

              <p>Esperamos que este email o encontre bem. Segue em anexo o <strong>relatório de membros da Igreja Restitui</strong> gerado automaticamente pelo nosso sistema de gestão.</p>

              <div class="highlight">
                <h3 style="margin-top: 0;">📋 Conteúdo do Relatório:</h3>
                <ul>
                  <li>Estatísticas gerais de membros</li>
                  <li>Distribuição por gênero</li>
                  <li>Análise visual dos dados</li>
                  <li>Resumo executivo</li>
                </ul>
              </div>

              <p>Este relatório contém as <strong>informações mais atualizadas</strong> dos membros cadastrados em nosso sistema, gerado na data de hoje.</p>

              <p>O arquivo PDF em anexo pode ser visualizado, impresso ou compartilhado conforme necessário para as atividades administrativas da igreja.</p>

              <p>Se você tiver qualquer dúvida sobre o relatório ou precisar de informações adicionais, não hesite em entrar em contato conosco.</p>
            </div>

            <div class="footer">
              <p style="margin: 0;"><strong>Igreja Restitui - Sistema de Gestão de Membros</strong></p>
              <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">
                Este email foi enviado automaticamente pelo sistema. Data: ${new Date().toLocaleDateString(
                  "pt-BR"
                )}
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments: [
        {
          filename:
            pdfFile.originalname ||
            `relatorio_membros_${new Date().toISOString().split("T")[0]}.pdf`,
          content: pdfFile.buffer,
          contentType: "application/pdf",
        },
      ],
    };

    // Verificar conexão com o servidor de email
    await transporter.verify();

    // Enviar o email
    const info = await transporter.sendMail(mailOptions);

    console.log("Email enviado com sucesso:", info.messageId);

    res.json({
      success: true,
      message: "Relatório enviado com sucesso!",
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Erro ao enviar email:", error);

    // Diferentes tipos de erro
    let errorMessage = "Erro interno do servidor";

    if (error.code === "EAUTH") {
      errorMessage = "Erro de autenticação. Verifique as credenciais do email.";
    } else if (error.code === "ECONNECTION") {
      errorMessage = "Erro de conexão com o servidor de email.";
    } else if (error.responseCode === 535) {
      errorMessage = "Credenciais de email inválidas.";
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Middleware de tratamento de erros
app.use((error, req, res, next) => {
  console.error("Erro não tratado:", error);
  res.status(500).json({
    success: false,
    message: "Erro interno do servidor",
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor de email rodando na porta ${PORT}`);
  console.log(
    `📧 Configuração de email: ${process.env.EMAIL_USER || "Não configurado"}`
  );
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

export default app;
