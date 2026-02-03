import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';
import {
  COLORS, SPACING, FONT_SIZES,
  formatRelativeTime, getInitials
} from '@raftup/shared';

interface Post {
  id: string;
  content: string;
  mediaUrls: string[];
  riverName: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  author: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
  };
  isLiked?: boolean;
}

export default function CommunityScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles!posts_author_id_fkey(id, display_name, avatar_url)
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      const formattedPosts = (data || []).map(post => ({
        id: post.id,
        content: post.content,
        mediaUrls: post.media_urls || [],
        riverName: post.river_name,
        likesCount: post.likes_count,
        commentsCount: post.comments_count,
        createdAt: post.created_at,
        author: {
          id: post.author?.id,
          displayName: post.author?.display_name || 'Anonymous',
          avatarUrl: post.author?.avatar_url,
        },
      }));

      setPosts(formattedPosts);
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }

    // Optimistic update
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1, isLiked: !p.isLiked }
        : p
    ));

    // TODO: Implement actual like/unlike API call
  };

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchPosts();
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Create Post Button */}
      {isAuthenticated && (
        <TouchableOpacity style={styles.createPostBar}>
          <View style={styles.createAvatar}>
            <Ionicons name="person" size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.createPlaceholder}>Share your river adventure...</Text>
          <Ionicons name="images-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      )}

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLike={() => handleLike(item.id)}
            onComment={() => { }}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📸</Text>
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptyText}>
              Be the first to share your rafting adventure!
            </Text>
          </View>
        }
      />
    </View>
  );
}

function PostCard({
  post,
  onLike,
  onComment
}: {
  post: Post;
  onLike: () => void;
  onComment: () => void;
}) {
  return (
    <View style={styles.postCard}>
      {/* Header */}
      <View style={styles.postHeader}>
        <View style={styles.authorAvatar}>
          <Text style={styles.authorInitial}>
            {getInitials(post.author.displayName)}
          </Text>
        </View>
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{post.author.displayName}</Text>
          <View style={styles.postMeta}>
            <Text style={styles.postTime}>{formatRelativeTime(post.createdAt)}</Text>
            {post.riverName && (
              <>
                <Text style={styles.metaDot}>•</Text>
                <Ionicons name="water" size={12} color={COLORS.primary} />
                <Text style={styles.riverName}>{post.riverName}</Text>
              </>
            )}
          </View>
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {post.content && (
        <Text style={styles.postContent}>{post.content}</Text>
      )}

      {/* Images */}
      {post.mediaUrls && post.mediaUrls.length > 0 && (
        <View style={styles.mediaContainer}>
          {post.mediaUrls.length === 1 ? (
            <Image
              source={{ uri: post.mediaUrls[0] }}
              style={styles.singleImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imageGrid}>
              {post.mediaUrls.slice(0, 4).map((url, index) => (
                <Image
                  key={index}
                  source={{ uri: url }}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              ))}
              {post.mediaUrls.length > 4 && (
                <View style={styles.moreOverlay}>
                  <Text style={styles.moreText}>+{post.mediaUrls.length - 4}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {/* Actions */}
      <View style={styles.postActions}>
        <TouchableOpacity style={styles.actionButton} onPress={onLike}>
          <Ionicons
            name={post.isLiked ? "heart" : "heart-outline"}
            size={22}
            color={post.isLiked ? COLORS.error : COLORS.textSecondary}
          />
          <Text style={[styles.actionText, post.isLiked && styles.actionTextActive]}>
            {post.likesCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onComment}>
          <Ionicons name="chatbubble-outline" size={20} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>{post.commentsCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-outline" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPostBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  createAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPlaceholder: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  listContent: {
    padding: SPACING.sm,
  },
  postCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  authorInitial: {
    color: '#fff',
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
  authorInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  authorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  metaDot: {
    color: COLORS.textSecondary,
  },
  riverName: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
  },
  postContent: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    lineHeight: 22,
  },
  mediaContainer: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: 12,
    overflow: 'hidden',
  },
  singleImage: {
    width: '100%',
    height: 250,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  gridImage: {
    width: '49%',
    height: 150,
  },
  moreOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '49%',
    height: 150,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreText: {
    color: '#fff',
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
  },
  postActions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  actionTextActive: {
    color: COLORS.error,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: SPACING.xxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
