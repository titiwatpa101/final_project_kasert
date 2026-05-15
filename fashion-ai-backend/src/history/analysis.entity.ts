import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

@Entity('analyses')
export class Analysis {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.analyses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: number;

  @Column({ type: 'text' })
  image_path: string;

  @Column({ type: 'text' })
  image_url: string;

  @Column({ type: 'longtext' })
  analysis_json: string;

  @Column({ type: 'longtext' })
  inspirations_json: string;

  @CreateDateColumn()
  created_at: Date;
}
