import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Glance } from '../../data/glance.data';
import { Icon } from '../../shared/components/icon/icon';
import { RichPipe } from '../../shared/pipes/rich.pipe';

/** The topic on one screen: a picture of it, when to use it, when not to, the key idea. */
@Component({
  selector: 'app-topic-glance',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, RichPipe],
  templateUrl: './topic-glance.html',
  styleUrl: './topic-glance.scss',
})
export class TopicGlance {
  readonly glance = input.required<Glance>();
  readonly label = input.required<string>();
}
