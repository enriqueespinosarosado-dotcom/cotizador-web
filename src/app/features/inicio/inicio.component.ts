import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBarService } from '../../core/services/app-bar.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InicioComponent implements OnInit {
  private appBar = inject(AppBarService);

  ngOnInit(): void {
    this.appBar.configurar({ titulo: 'ESCAR Soluciones', back: null });
  }
}
