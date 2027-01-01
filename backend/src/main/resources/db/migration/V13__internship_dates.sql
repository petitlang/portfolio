-- The internship starts in February 2027 and ends by the end of August 2027.

update profile
set open_to = '{"en":"End-of-studies internship of at least 6 months in full-stack development, embedded systems or AI, starting in February 2027 and ending by the end of August 2027.","fr":"Stage de fin d''études de 6 mois minimum en développement full-stack, systèmes embarqués ou IA, début en février 2027, fin au plus tard fin août 2027.","zh":"寻找至少 6 个月的毕业实习，方向为全栈开发、嵌入式系统或 AI，2027 年 2 月开始，最晚 2027 年 8 月底结束。"}'::jsonb
where id = 1;
