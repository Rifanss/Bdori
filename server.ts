import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for sending email
  app.post("/api/send-services", async (req, res) => {
    const { services } = req.body;

    if (!services || !Array.isArray(services) || services.length === 0) {
      return res.status(400).json({ error: "لا توجد خدمات لإرسالها" });
    }

    // Validate that all services have required fields
    const isValid = services.every(s => s.type && s.description && s.price);
    if (!isValid) {
      return res.status(400).json({ error: "يرجى إكمال جميع الحقول لكل خدمة قبل الإرسال" });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "sssrifans@gmail.com",
        pass: "vgxfzmqxpvqeftgp",
      },
      debug: true, // show debug output
      logger: true // log information in console
    });

    const servicesHtml = services.map((s, i) => `
      <div style="border: 1px solid #ff69b4; padding: 10px; margin-bottom: 10px; border-radius: 10px; background-color: #fff5f8;">
        <h3 style="color: #db2777; margin-top: 0;">خدمة #${i + 1}: ${s.type}</h3>
        <p><strong>الوصف:</strong> ${s.description}</p>
        <p><strong>السعر:</strong> ${s.price} ريال</p>
      </div>
    `).join("");

    const mailOptions = {
      from: "sssrifans@gmail.com",
      to: "fahad69gay@gmail.com",
      subject: "قائمة خدمات جديدة من بدوري",
      html: `
        <div dir="rtl" style="font-family: sans-serif; max-width: 600px; margin: auto;">
          <h2 style="color: #db2777; text-align: center;">قائمة الخدمات المقدمة إلى بدوري</h2>
          ${servicesHtml}
        </div>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: "تم إرسال القائمة بنجاح" });
    } catch (error) {
      console.error("Email error:", error);
      res.status(500).json({ error: "فشل في إرسال البريد الإلكتروني" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
