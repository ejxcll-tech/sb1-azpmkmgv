/*
  # Fix missing DELETE RLS policies

  ## Summary
  Two tables were missing DELETE policies, preventing workspace owners from
  deleting their own data.

  ## Changes

  ### landing_pages
  - Add DELETE policy so owners can remove their own landing pages

  ### email_sequences
  - Add DELETE policy so owners can remove their own sequences
*/

CREATE POLICY "Owners can delete own landing pages"
  ON public.landing_pages FOR DELETE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can delete own sequences"
  ON public.email_sequences FOR DELETE TO authenticated
  USING (workspace_id IN (
    SELECT id FROM public.workspaces WHERE user_id = (SELECT auth.uid())
  ));
