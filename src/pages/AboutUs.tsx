import React from 'react';
import { Target, Eye, ShieldCheck, Heart, Award, Sparkles, GraduationCap, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-red/20 blur-[150px] rounded-full"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-red/10 blur-[150px] rounded-full"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-brand-red/10 border border-brand-red/20 mb-8"
            >
              <GraduationCap className="h-4 w-4 text-brand-red" />
              <span className="text-[10px] font-black text-brand-red uppercase tracking-[0.3em]">Institucional</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl lg:text-8xl font-black tracking-tight leading-none mb-10"
            >
              Forjando el <span className="text-brand-red">Futuro Técnico</span> de Latinoamérica
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-slate-400 font-medium leading-relaxed"
            >
              Skilltour Academy es el epicentro de la formación profesional moderna. Combinamos rigor académico con innovación tecnológica para transformar carreras.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-24 border-b border-white/5 bg-[#0d0f14]/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Misión */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-12 border-white/5 relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 -translate-y-4 translate-x-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-700">
                <Target className="h-40 w-40" />
              </div>
              <div className="w-14 h-14 bg-brand-red/10 rounded-2xl flex items-center justify-center mb-8 border border-brand-red/20">
                <Target className="h-7 w-7 text-brand-red" />
              </div>
              <h2 className="text-3xl font-black mb-6 uppercase tracking-tighter italic">Nuestra <span className="text-brand-red">Misión</span></h2>
              <p className="text-slate-400 text-lg leading-relaxed font-bold">
                Brindar educación técnica accesible, moderna y de alta calidad mediante el uso estratégico de tecnología innovadora e inteligencia artificial, preparando a los profesionales para los desafíos del mercado global con un enfoque práctico y resultados tangibles.
              </p>
            </motion.div>

            {/* Visión */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-12 border-white/5 relative group overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 -translate-y-4 translate-x-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-700">
                <Eye className="h-40 w-40" />
              </div>
              <div className="w-14 h-14 bg-brand-red/10 rounded-2xl flex items-center justify-center mb-8 border border-brand-red/20">
                <Eye className="h-7 w-7 text-brand-red" />
              </div>
              <h2 className="text-3xl font-black mb-6 uppercase tracking-tighter italic">Nuestra <span className="text-brand-red">Visión</span></h2>
              <p className="text-slate-400 text-lg leading-relaxed font-bold">
                Convertirse en la plataforma líder de formación digital y técnica en Latinoamérica, reconocida por su excelencia académica, su capacidad de adaptación constante y su compromiso inquebrantable con la transformación de vidas a través del aprendizaje continuo de excelencia.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-black tracking-tighter mb-6 underline decoration-brand-red decoration-8 underline-offset-8">NUESTROS VALORES</h2>
            <p className="text-slate-500 font-mono text-sm uppercase tracking-[0.5em]">El ADN de nuestra institución</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: "Innovación", desc: "Abrazamos el cambio y las nuevas tecnologías para ofrecer siempre lo último en educación digital." },
              { icon: Award, title: "Excelencia", desc: "No nos conformamos. Buscamos el más alto estándar en cada contenido, evaluación y experiencia." },
              { icon: ShieldCheck, title: "Integridad", desc: "Transparencia absoluta en nuestros procesos y veracidad garantizada en todas nuestras certificaciones." },
              { icon: Heart, title: "Accesibilidad", desc: "Creemos que la educación de calidad debe estar al alcance de todos, sin barreras geográficas o económicas." },
              { icon: Sparkles, title: "Aprendizaje Continuo", desc: "Fomentamos la mentalidad de crecimiento exponencial y la curiosidad intelectual inagotable." }
            ].map((val, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 bg-white/[0.02] border border-white/5 rounded-3xl hover:border-brand-red/30 transition-all group"
              >
                <div className="w-12 h-12 bg-brand-red/5 rounded-xl flex items-center justify-center mb-6 text-brand-red group-hover:scale-110 transition-transform">
                  <val.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-black mb-4 uppercase tracking-tight">{val.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Requisitos / Call to Action */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto glass-card p-12 lg:p-20 bg-gradient-to-br from-brand-red/10 to-transparent border-brand-red/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-10 blur-xl">
             <GraduationCap className="h-64 w-64 text-brand-red" />
          </div>
          
          <div className="relative z-10 text-center">
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight mb-8">Requisitos de <span className="text-brand-red underline">Excelencia</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-2xl mx-auto mb-12">
              {[
                "Compromiso con el éxito profesional",
                "Mente abierta a la tecnología",
                "Deseo de superación constante",
                "Disciplina en el estudio autónomo"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                    <CheckCircle2 className="h-3 w-3" />
                  </div>
                  <span className="text-sm font-bold text-slate-300">{item}</span>
                </div>
              ))}
            </div>
            
            <button className="bg-brand-red text-white px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-brand-red-hover transition-all red-glow flex items-center gap-4 mx-auto group">
              Comenzar mi Carrera
              <ArrowRight className="h-4 w-4 group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer-like bottom area for aesthetics */}
      <div className="py-12 border-t border-white/5 text-center">
        <p className="text-[10px] font-mono text-slate-600 uppercase tracking-[0.5em]">Skilltour Academy • Institucional • 2026</p>
      </div>
    </div>
  );
};

export default AboutUs;
