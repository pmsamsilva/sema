-- Dados iniciais do painel SEMA. Execute depois do schema.sql.
-- Todos os processos começam na etapa 0 ("Planejamento (DFD)") e sem dados de SEI.

insert into public.processos
  (grupo_despesa, objeto, fonte_recurso, previsao_valor, responsavel, prioridade, etapa_idx)
values
  ('ZOOLÓGICO', 'Aquisição de material de limpeza e higienização para o Zoológico Municipal e Canil Municipal', 1, 300000, 'André', 'Alta', 0),
  ('CONSTRUÇÃO', 'Construção do Canil', 1, 1000000, 'André', 'Alta', 0),
  ('SAÚDE ANIMAL', 'Contratação de empresa para o fornecimento parcelado de ração para alimentação dos animais abrigados na seção de proteção e bem-estar animal', 1, 600000, 'André', 'Alta', 0),
  ('ZOOLÓGICO', 'Fornecimento de medicamento condroprotetor para utilização em animais idosos do Zoológico', 1, 90000, 'André', 'Alta', 0),
  ('SAÚDE ANIMAL', 'Fornecimento de vacinas, medicamentos e insumos', 1, 400000, 'André', 'Alta', 0),
  ('ZOOLÓGICO', 'Medicamento de uso veterinário e humano para Zoológico', 1, 300000, 'André', 'Alta', 0),
  ('ZOOLÓGICO', 'Prestação de serviço de operação de caixa em bilheteria e controle de acesso de visitantes ao parque zoológico municipal "Quinzinho de Barros"', 1, 500000, 'André', 'Alta', 0),
  ('SAÚDE ANIMAL', 'Prestação de serviços de trato, manejo, resgate de animais errantes de pequeno, médio e grande porte soltos em vias públicas, vítimas de maus tratos, e oferta de vagas para alojamento e tratamento; atendimento a zoonoses de relevância para a saúde pública, para atender a Secretaria do Meio Ambiente e Sustentabilidade e a Secretaria da Saúde, com equipe e veículos apropriados', 1, 4000000, 'André', 'Alta', 0),
  ('ZOOLÓGICO', 'Prestação de serviço de trato e manejo de animais selvagens mantidos sob cuidados humanos e outras atividades relacionadas do Parque Zoológico Municipal Quinzinho de Barros (PZMQB)', 1, 4530000, 'André', 'Alta', 0),
  ('ZOOLÓGICO', 'Serviços de conservação, manutenção, manejo e educação ambiental no PZMQB', 3, 696327, 'André', 'Alta', 0),
  ('SAÚDE ANIMAL', 'Fornecimento de ração para aves em crescimento ou engorda que habitam o Parque do Paço Municipal e outros parques pertencentes à SEMA', 1, 54000, 'André', 'Alta', 0),
  ('SERVIÇO DE LIMPEZA (PRÓPRIOS)', 'Contratação de serviços de limpeza com fornecimento de mão de obra e equipamentos para o Paço Municipal e outras unidades da Prefeitura de Sorocaba', 1, 468754.08, 'André', 'Baixa', 0),
  ('MANUTENÇÃO E CONSERVAÇÃO PREDIAL', 'Serviços de manutenção predial preventiva e corretiva do PZMQB e Canil Municipal', 1, 150000, 'André', 'Baixa', 0),
  ('EQUIPAMENTOS E MATERIAL PERMANENTE', 'Aquisição de equipamentos para uso no Canil Municipal', 1, 100000, 'André', 'Baixa', 0),
  ('SAÚDE ANIMAL', 'Aquisição de microchip para animais do Canil Municipal e do Zoológico', 1, 25000, 'André', 'Baixa', 0),
  ('CONSTRUÇÃO', 'Construção de sala de necropsia no Parque Zoológico', 1, 200000, 'André', 'Baixa', 0),
  ('CONSULTORIA E APOIO TÉCNICO', 'Contratação de empresa para prestação de serviços de consultoria técnica visando subsidiar o processo de concessão do Zoológico Municipal "Quinzinho de Barros"', 1, 100000, 'André', 'Baixa', 0),
  ('ZOOLÓGICO', 'Filiação do Zoológico Municipal "Quinzinho de Barros"', 1, 7000, 'André', 'Baixa', 0),
  ('LOCAÇÃO IMÓVEL', 'Locação do prédio onde funciona o Canil Municipal (Seção de Proteção e Bem-Estar Animal — SPBEA/SEMA e Seção de Controle Animal — SCA/SES)', 1, 72000, 'André', 'Baixa', 0),
  ('MANUTENÇÃO E CONSERVAÇÃO PREDIAL', 'Obras de adequação de acessibilidade — Canil Municipal', 1, 10000, 'André', 'Baixa', 0),
  ('MANUTENÇÃO E CONSERVAÇÃO PREDIAL', 'Obras para regularização junto ao Corpo de Bombeiros — Canil Municipal', 1, 14000, 'André', 'Baixa', 0),
  ('ZOOLÓGICO', 'Prestação de serviço de dosimetria radiológica pessoal para os médicos veterinários do Parque Zoológico Municipal "Quinzinho de Barros"', 1, 1700, 'André', 'Baixa', 0),
  ('ZOOLÓGICO', 'Serviço de exames anatomopatológicos — Zoológico Municipal/SEMA', 1, 31200, 'André', 'Baixa', 0),
  ('SAÚDE ANIMAL', 'Serviços de atendimento veterinário (emenda estadual)', 2, 300000, 'André', 'Baixa', 0),
  ('CONSTRUÇÃO', 'Construção do CETAS — Centro de Triagem de Animais Silvestres', 1, 500000, 'André', 'Média', 0),
  ('ZOOLÓGICO', 'Dedetização e desratização do Canil e do Zoológico', 1, 100000, 'André', 'Média', 0),
  ('SERVIÇOS DIVERSOS', 'Operacionalização do CETAS — Centro de Triagem de Animais Silvestres', 1, 500000, 'André', 'Média', 0),
  ('MANUTENÇÃO E CONSERVAÇÃO PREDIAL', 'Reforma e ampliação no recinto do elefante Sandro', 1, 100000, 'André', 'Média', 0),
  ('ZOOLÓGICO', 'Serviço especializado de execução de análises laboratoriais para animais selvagens do setor veterinário do Zoológico', 1, 38000, 'André', 'Média', 0),
  ('SAÚDE ANIMAL', 'Serviço integrado de bem-estar animal — lote 02', 1, 6000000, 'André', 'Média', 0),
  ('ZOOLÓGICO', 'Vacinas antirrábicas para os animais mamíferos da ordem carnívora do Parque Zoológico Municipal "Quinzinho de Barros" — SEMA', 1, 4000, 'André', 'Média', 0),
  ('SAÚDE ANIMAL', 'Vacinas e testes rápidos utilizados no diagnóstico e prevenção de doenças infectocontagiosas em cães e gatos resgatados em situação de maus-tratos e alojados no Abrigo Municipal', 1, 100000, 'André', 'Média', 0);
