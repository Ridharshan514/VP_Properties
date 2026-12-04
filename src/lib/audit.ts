import { supabase } from '@/integrations/supabase/client';

export type AuditAction = 
  | 'property_created'
  | 'property_updated'
  | 'property_deleted'
  | 'property_featured'
  | 'property_unfeatured'
  | 'property_status_changed'
  | 'enquiry_status_changed'
  | 'enquiry_deleted'
  | 'bulk_delete'
  | 'bulk_status_update'
  | 'bulk_featured'
  | 'blog_created'
  | 'blog_updated'
  | 'blog_deleted'
  | 'blog_published'
  | 'blog_draft';

export type EntityType = 'property' | 'enquiry' | 'blog_post';

export async function logAuditAction(
  action: AuditAction,
  entityType: EntityType,
  entityId?: string,
  details?: Record<string, unknown>
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await (supabase.from('audit_logs') as any).insert({
      user_id: user.id,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      details: details || null,
    });
  } catch (error) {
    console.error('Audit log error:', error);
  }
}
