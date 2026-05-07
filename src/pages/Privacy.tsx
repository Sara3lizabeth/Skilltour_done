import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Eye, Lock, Database, Globe, Mail, Fingerprint } from 'lucide-react';

const Privacy: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white py-24">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-brand-red/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-brand-red/20 shadow-[0_0_20px_rgba(255,0,76,0.1)]">
            <Lock className="h-8 w-8 text-brand-red" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tight mb-4 uppercase italic">Política de <span className="text-brand-red">Privacidad</span></h1>
          <p className="text-slate-500 font-mono text-xs uppercase tracking-[0.4em]">Última actualización: Mayo 2026</p>
        </motion.div>

        <div className="glass-card p-10 lg:p-16 border-white/5 space-y-12">
          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Fingerprint className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">1. Recopilación de Información</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Recopilamos información personal necesaria para la prestación de nuestros servicios educativos, incluyendo su nombre, correo electrónico, datos de navegación y progreso académico. Esta información se obtiene de manera transparente a través de su interacción con la plataforma.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Database className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">2. Uso de los Datos</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Sus datos se utilizan primordialmente para:
            </p>
            <ul className="list-disc list-inside text-slate-400 space-y-2 font-medium ml-4">
              <li>Gestionar su acceso y cuenta educativa.</li>
              <li>Personalizar su experiencia de aprendizaje.</li>
              <li>Generar y verificar sus certificaciones académicas.</li>
              <li>Comunicar actualizaciones importantes del servicio.</li>
              <li>Mejorar técnicamente nuestra infraestructura mediante analíticas agregadas.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <ShieldCheck className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">3. Seguridad de la Información</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Implementamos protocolos de seguridad de nivel industrial para proteger sus datos contra accesos no autorizados, alteración, divulgación o destrucción. Esto incluye encriptación SSL/TLS, auditorías de seguridad periódicas y controles de acceso restringido a bases de datos.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Globe className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">4. Cookies y Seguimiento</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Utilizamos cookies esenciales para el funcionamiento de la sesión y cookies analíticas para entender cómo se utiliza el sitio. Usted puede configurar su navegador para rechazar cookies, aunque esto podría afectar la funcionalidad de la plataforma.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Mail className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">5. Sus Derechos</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Usted tiene derecho a acceder, rectificar o eliminar su información personal en cualquier momento. Para ejercer estos derechos, puede dirigirse a la configuración de su perfil o contactar con nuestro oficial de protección de datos.
            </p>
          </section>

          <div className="pt-12 border-t border-white/5 mt-16 text-center">
             <p className="text-slate-600 text-sm font-medium italic">Su privacidad es nuestra prioridad académica fundamental.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
