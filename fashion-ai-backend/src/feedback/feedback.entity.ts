import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

@Entity('feedbacks')
export class Feedback {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: number;

  @Column({ type: 'int' })
  rating: number; // 1-5

  @Column({ type: 'varchar', length: 10, nullable: true })
  emoji: string | null; // "😍" "😊" "😐" "😕" "😤"

  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @Column({ type: 'varchar', default: 'post_analysis' })
  trigger: string; // 'post_analysis' | 'daily' | 'periodic'

  @CreateDateColumn()
  created_at: Date;
}
