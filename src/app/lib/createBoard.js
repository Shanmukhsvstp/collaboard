import { supabase } from './supabaseClient';

export async function createBoard(title = null) {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    throw new Error('Not logged in');
  }

  const user = userData.user;

  // Insert the new board
  const { data, error } = await supabase.from('boards').insert([{created_by: user.id, title}]).select('id').single();

  if (error) {
    throw error;
  }

  // Increment user's board_count in auth metadata
  const newBoardCount = (user.user_metadata?.board_count || 0) + 1;

  const { error: updateError } = await supabase.auth.updateUser({data: {board_count: newBoardCount}});
  
  if (updateError) {
    console.error(updateError);
  }

  return data.id;
}
