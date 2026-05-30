-- Exemplo de formatação: abra este arquivo no VSCode e pressione Shift+Alt+F

-- Consulta simples
select t.id,t.nome,t.valor from tabela t inner join outra o on t.id=o.id where t.ativo=1 and t.valor>100 order by t.nome

-- Stored procedure
create procedure sp_busca_clientes @ativo bit=1 as begin select c.id,c.nome,c.email from clientes c where c.ativo=@ativo order by c.nome end

-- Subquery
select id from pedidos where cliente_id in (select id from clientes where ativo=1 and cidade='São Paulo')

-- CASE WHEN
select id, case when valor > 1000 then 'alto' when valor > 100 then 'medio' else 'baixo' end as faixa from pedidos
