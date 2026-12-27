-- NOT VALID: applies to new and updated rows, so it never fails on existing data
alter table public.projects add constraint projects_slug_reserved check (
  slug not in ('login','signup','auth','account','billing','support','help','docs','status','blog','cdn','static','assets','security','abuse','verify','secure','root','ftp','smtp','imap','pop','webmail','autodiscover','ns1','ns2','dev','staging','test')
  and slug not like 'xn--%') not valid;
