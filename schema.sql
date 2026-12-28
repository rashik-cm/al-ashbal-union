create table if not exists users(id serial primary key,email text unique not null,password_hash text not null,
 role text not null check(role in('super_admin','editor','content_manager','media_manager')));
create table if not exists sessions(token_hash text primary key,user_id int not null references users on delete cascade,expires_at timestamptz not null);
create table if not exists content(id serial primary key,type text not null,title text not null,summary text not null default '',
 body text not null default '',image_url text,file_url text,event_date date,status text not null default 'draft' check(status in('draft','published')),
 publish_at timestamptz not null default now(),author_id int references users on delete set null);
create table if not exists media(id uuid primary key default gen_random_uuid(),mime text not null,data bytea not null);
alter table content add column if not exists term text not null default '';
alter table content add column if not exists lang text not null default 'all';
create table if not exists settings(key text primary key,value text not null);
create table if not exists registrations(id serial primary key,name text not null,class text not null,programme text not null,phone text not null,created_at timestamptz not null default now());
create table if not exists records(id serial primary key,kind text not null,title text not null,detail text not null default '',amount numeric not null default 0,day date);
alter table users drop constraint if exists users_role_check;
alter table users add constraint users_role_check check(role in('super_admin','editor','content_manager','media_manager','treasurer'));
create table if not exists hits(form text not null,key text not null,at timestamptz not null default now());
create table if not exists messages(id serial primary key,name text not null,email text not null,message text not null,
 is_read boolean not null default false,created_at timestamptz not null default now());
create table if not exists audit_logs(id serial primary key,actor text not null,action text not null,created_at timestamptz not null default now());
