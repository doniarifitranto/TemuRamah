-- The webhook verifies the charged amount before invoking the server-only ticket RPC.
grant select on public.orders to service_role;
