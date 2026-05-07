import React from 'react';
import { motion } from 'motion/react';
import { Scale, Shield, FileText, Gavel, Users, Lock, Award } from 'lucide-react';

const Terms: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white py-24">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-brand-red/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-brand-red/20 shadow-[0_0_20px_rgba(255,0,76,0.1)]">
            <Scale className="h-8 w-8 text-brand-red" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tight mb-4 uppercase italic">Términos de <span className="text-brand-red">Servicio</span></h1>
          <p className="text-slate-500 font-mono text-xs uppercase tracking-[0.4em]">Última actualización: Mayo 2026</p>
        </motion.div>

        <div className="glass-card p-10 lg:p-16 border-white/5 space-y-12">
          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Shield className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">1. Aceptación de los Términos</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Al acceder y utilizar Skilltour Academy, el usuario acepta de manera expresa y sin reservas los presentes Términos de Servicio. Estos términos constituyen un acuerdo legal vinculante entre el usuario y Skilltour Academy respecto al uso de nuestra plataforma educativa y servicios asociados.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <FileText className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">2. Acceso a la Plataforma</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              El acceso a ciertos contenidos puede requerir el registro previo y la creación de una cuenta de usuario. El usuario es responsable de mantener la confidencialidad de sus credenciales y de toda la actividad que ocurra bajo su cuenta. Nos reservamos el derecho de suspender o cancelar cuentas que violen nuestras normas de comunidad.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Award className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">3. Propiedad Intelectual</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Todo el contenido disponible en Skilltour Academy, incluyendo pero no limitado a videos, textos, evaluaciones, diseños y software, es propiedad exclusiva de Skilltour Academy o de sus licenciantes y está protegido por leyes de derechos de autor internacionales. Se otorga una licencia limitada, no exclusiva e intransferible para fines educativos personales.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Users className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">4. Certificados y Acreditación</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Los certificados emitidos por Skilltour Academy avalan la culminación exitosa de los requisitos académicos específicos de cada curso. Estos certificados son digitales y cuentan con un sistema de verificación único para garantizar su autenticidad ante terceros.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-brand-red">
               <Lock className="h-5 w-5" />
               <h2 className="text-xl font-black uppercase tracking-tight">5. Limitación de Responsabilidad</h2>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium">
              Skilltour Academy se esfuerza por mantener la plataforma operativa y actualizada, sin embargo, no garantiza la infalibilidad técnica de los servicios. No nos responsabilizamos por daños indirectos derivados del uso o imposibilidad de uso de la plataforma.
            </p>
          </section>

          <div className="pt-12 border-t border-white/5 mt-16 text-center">
             <p className="text-slate-600 text-sm font-medium italic">Para cualquier aclaración sobre estos términos, por favor contáctenos a través de nuestro soporte institucional.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
