import { getUserName } from "./auth";
import { accessFor } from "./classroom";
import { POSTS_KEY, delay, readList, writeList, type Comment, type Post } from "./store";

export type { Comment, Post, PostKind } from "./store";

const readPosts = () => readList<Post>(POSTS_KEY);
const writePosts = (list: Post[]) => writeList(POSTS_KEY, list);

function findPost(postId: string, token: string) {
  const all = readPosts();
  const post = all.find((p) => p.id === postId);
  if (!post) throw new Error("This post no longer exists");
  const access = accessFor(post.classId, token);
  return { all, post, ...access };
}

/** Newest first, like the Stream in Google Classroom. */
export async function listPosts(classId: string, token: string): Promise<Post[]> {
  await delay(250);
  accessFor(classId, token);
  return readPosts()
    .filter((p) => p.classId === classId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createPost(classId: string, text: string, token: string): Promise<Post> {
  await delay(300);
  const { userId, isTeacher } = accessFor(classId, token);
  if (!isTeacher) throw new Error("Only the teacher can post announcements");

  const post: Post = {
    id: crypto.randomUUID(),
    classId,
    authorId: userId,
    authorName: getUserName(userId),
    kind: "announcement",
    text: text.trim(),
    createdAt: new Date().toISOString(),
    comments: [],
  };
  writePosts([post, ...readPosts()]);
  return post;
}

export async function updatePost(postId: string, text: string, token: string): Promise<Post> {
  await delay(300);
  const { all, post, isTeacher } = findPost(postId, token);
  if (!isTeacher) throw new Error("Only the teacher can edit announcements");
  if (post.kind !== "announcement") throw new Error("Edit this from the Classwork tab");

  post.text = text.trim();
  post.editedAt = new Date().toISOString();
  writePosts(all);
  return post;
}

export async function deletePost(postId: string, token: string): Promise<void> {
  await delay(300);
  const { all, post, isTeacher } = findPost(postId, token);
  if (!isTeacher) throw new Error("Only the teacher can delete announcements");
  if (post.kind !== "announcement") throw new Error("Delete this from the Classwork tab");

  writePosts(all.filter((p) => p.id !== postId));
}

export async function addComment(postId: string, text: string, token: string): Promise<Post> {
  await delay(250);
  const { all, post, userId } = findPost(postId, token);
  const comment: Comment = {
    id: crypto.randomUUID(),
    authorId: userId,
    authorName: getUserName(userId),
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  post.comments.push(comment);
  writePosts(all);
  return post;
}

export async function deleteComment(postId: string, commentId: string, token: string): Promise<Post> {
  await delay(250);
  const { all, post, userId, isTeacher } = findPost(postId, token);
  const comment = post.comments.find((c) => c.id === commentId);
  if (!comment) return post;
  if (!isTeacher && comment.authorId !== userId) throw new Error("You can only delete your own comments");

  post.comments = post.comments.filter((c) => c.id !== commentId);
  writePosts(all);
  return post;
}
